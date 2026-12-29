import 'dotenv/config';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { hashPassword } from '../src/auth/password.js';
import { configureApp } from '../src/configure-app.js';
import {
  getBusinessDay,
  getDayRange,
} from '../src/notification/business-day.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';

const ADMIN = { email: 'e2e@example.com', password: 'e2e-password' };

const MISSING_ID = '00000000-0000-4000-8000-000000000000';

// [path used by post/edit/get/delete, path used by toggle]
const MASTER_ROUTES = [
  ['data-source', 'source-data'],
  ['data-group', 'data-group'],
  ['priority', 'priority'],
  ['potential', 'potential'],
  ['zone', 'zone'],
  ['category', 'category'],
  ['type-work', 'type-work'],
];

describe('CleanBattle API', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  // Keeps the login cookie between requests.
  let http: () => ReturnType<typeof request.agent>;
  const anonymous = () => request(app.getHttpServer());

  const find = async (path: string, id: string) => {
    const { body } = await http().get(`/get-${path}`).expect(200);
    return body.AllData.find((row: { _id: string }) => row._id === id);
  };

  beforeAll(async () => {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) throw new Error('Set TEST_DATABASE_URL to run the e2e tests');
    process.env.DATABASE_URL = url;
    process.env.JWT_SECRET = 'e2e-test-secret-'.repeat(3);

    const { AppModule } = await import('../src/app.module.js');
    const { PrismaService } = await import('../src/prisma/prisma.service.js');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    const passwordHash = await hashPassword(ADMIN.password);
    await prisma.admin.upsert({
      where: { email: ADMIN.email },
      create: { email: ADMIN.email, passwordHash },
      update: { passwordHash },
    });
    const agent = request.agent(app.getHttpServer());
    await agent.post('/auth/login').send(ADMIN).expect(200);
    http = () => agent;
  });

  afterAll(async () => {
    await prisma?.admin.deleteMany({ where: { email: ADMIN.email } });
    await app?.close();
  });

  it('GET / responds without a login', () =>
    anonymous().get('/').expect(200, 'Hello Server'));

  describe('login', () => {
    it('protects every data route', async () => {
      for (const path of [...MASTER_ROUTES.map(([p]) => p), 'customer-info']) {
        await anonymous().get(`/get-${path}`).expect(401);
        await anonymous().post(`/post-${path}`).send({}).expect(401);
        await anonymous().delete(`/delete-${path}/${MISSING_ID}`).expect(401);
      }
      await anonymous().get('/notifications').expect(401);
      await anonymous().get('/auth/me').expect(401);
      await anonymous()
        .get('/auth/me')
        .set('Cookie', 'cleanbattle_session=forged')
        .expect(401);
    });

    it('returns the admin without the password hash', async () => {
      const { body } = await http().get('/auth/me').expect(200);
      expect(body).toEqual({
        id: expect.any(String),
        email: ADMIN.email,
        name: '',
        createdAt: expect.any(String),
      });
    });

    it('gives the same answer for a wrong email and a wrong password', async () => {
      const wrong = [
        { ...ADMIN, password: 'wrong' },
        { ...ADMIN, email: 'nobody@example.com' },
      ];
      for (const body of wrong) {
        const res = await anonymous().post('/auth/login').send(body);
        expect(res.status).toBe(401);
        expect(res.body.message).toBe('Wrong email or password');
      }
    });

    it('sets a safe cookie, longer with remember, and clears it on logout', async () => {
      const agent = request.agent(app.getHttpServer());
      const login = (remember: boolean) =>
        agent
          .post('/auth/login')
          .send({ ...ADMIN, email: ' E2E@Example.com ', remember })
          .expect(200);

      const session = (await login(false)).headers['set-cookie'][0];
      expect(session).toContain('HttpOnly');
      expect(session).toContain('SameSite=Lax');
      expect(session).not.toContain('Max-Age');
      expect((await login(true)).headers['set-cookie'][0]).toContain(
        'Max-Age=2592000',
      );

      await agent.post('/auth/logout').expect(204);
      await agent.get('/get-zone').expect(401);
    });

    it('updates the profile, and asks for the password to change the email', async () => {
      const update = (body: object) => http().patch('/auth/me').send(body);
      const { email } = ADMIN;
      const newEmail = 'e2e-new@example.com';

      const { body } = await update({ name: ' Test Admin ', email }).expect(
        200,
      );
      expect(body).toMatchObject({ name: 'Test Admin', email });
      expect(body).not.toHaveProperty('passwordHash');

      await update({ name: '', email: newEmail }).expect(400);
      await update({ name: '', email: 'not an email' }).expect(400);
      await prisma.admin.create({
        data: { email: newEmail, passwordHash: 'x' },
      });
      const change = {
        name: '',
        email: newEmail,
        currentPassword: ADMIN.password,
      };
      await update(change).expect(409);
      await prisma.admin.delete({ where: { email: newEmail } });
      await update(change).expect(200);
      await update({ ...change, email }).expect(200);
    });

    it('changes the password and logs out other browsers', async () => {
      const other = request.agent(app.getHttpServer());
      await other.post('/auth/login').send(ADMIN).expect(200);

      const newPassword = 'another-password';
      const change = (currentPassword: string, next: string) =>
        http()
          .post('/auth/change-password')
          .send({ currentPassword, newPassword: next });
      await change('wrong', newPassword).expect(400);
      await change(ADMIN.password, 'short').expect(400);
      await change(ADMIN.password, newPassword).expect(204);

      await http().get('/auth/me').expect(200);
      await other.get('/auth/me').expect(401);
      await anonymous().post('/auth/login').send(ADMIN).expect(401);
      await change(newPassword, ADMIN.password).expect(204);
    });

    it('stops guessing after too many tries', async () => {
      const statuses: number[] = [];
      for (let i = 0; i < 11; i++) {
        const res = await anonymous()
          .post('/auth/login')
          .send({ ...ADMIN, password: 'wrong' });
        statuses.push(res.status);
      }
      expect(statuses.at(-1)).toBe(429);
    });
  });

  describe.each(MASTER_ROUTES)('%s', (path, togglePath) => {
    it('creates, lists, edits, toggles and deletes', async () => {
      const { body: created } = await http()
        .post(`/post-${path}`)
        .send({ name: 'First', details: 'one' })
        .expect(200);
      expect(created).toMatchObject({
        name: 'First',
        details: 'one',
        is_active: '1',
      });
      const id = created._id;

      const { body: newer } = await http()
        .post(`/post-${path}`)
        .send({ name: 'Second' })
        .expect(200);
      const { body: list } = await http().get(`/get-${path}`).expect(200);
      expect(list.AllData[0]._id).toBe(newer._id);

      await http()
        .post(`/edit-${path}/${id}`)
        .send({ name: 'Edited', details: 'two' })
        .expect(200);
      expect(await find(path, id)).toMatchObject({
        name: 'Edited',
        details: 'two',
      });

      for (const is_active of ['0', '1']) {
        await http()
          .post(`/toggle-${togglePath}/${id}`)
          .send({ is_active })
          .expect(200);
        expect((await find(path, id)).is_active).toBe(is_active);
      }

      await http().delete(`/delete-${path}/${id}`).expect(200, 'Deleted');
      await http().delete(`/delete-${path}/${newer._id}`).expect(200);
      expect(await find(path, id)).toBeUndefined();
    });

    it('rejects bad input', async () => {
      await http().post(`/post-${path}`).send({ name: '' }).expect(400);
      await http().delete(`/delete-${path}/not-a-uuid`).expect(400);
      await http().delete(`/delete-${path}/${MISSING_ID}`).expect(404);
    });
  });

  it('stores basePrice sent as text and returns a number', async () => {
    const { body } = await http()
      .post('/post-type-work')
      .send({ name: 'Sofa', basePrice: '1250.50' })
      .expect(200);
    expect((await find('type-work', body._id)).basePrice).toBe(1250.5);
    await http().delete(`/delete-type-work/${body._id}`).expect(200);

    await http()
      .post('/post-type-work')
      .send({ name: 'Sofa', basePrice: 'abc' })
      .expect(400);
  });

  it('handles customers and their follow ups', async () => {
    const customer = {
      zone: 'North',
      category: 'Home',
      name: 'Test Customer',
      address: [{ id: '1', add: 'Road 1' }],
      asset: ['Sofa'],
      phone: '',
      email: '',
      whatsapp: '',
      details: '',
      source: 'On call',
      quotedPrice: 4000.5,
      building: '7(45)',
      tank: '1+1',
      leadStatus: 'Booked',
      contactDates: '21/1/2023',
    };
    const { body } = await http()
      .post('/post-customer-info')
      .send(customer)
      .expect(200);
    const id = body._id;
    expect(await find('customer-info', id)).toMatchObject({
      ...customer,
      follows: [],
      is_active: '1',
    });

    const follows = [{ id: '9', aid: '1', add1: 'Road 1', priority: 'High' }];
    await http()
      .post(`/edit-manager-panel/${id}`)
      .send({ follows })
      .expect(200);
    expect((await find('customer-info', id)).leadStatus).toBe('Booked');
    await http()
      .post(`/edit-manager-panel/${id}`)
      .send({ follows, leadStatus: 'No answer' })
      .expect(200);
    expect((await find('customer-info', id)).leadStatus).toBe('No answer');
    await http()
      .post(`/edit-customer-info/${id}`)
      .send({ ...customer, asset: ['Sofa', 'Carpet'] })
      .expect(200);
    await http()
      .post(`/toggle-customer-info/${id}`)
      .send({ is_active: '0' })
      .expect(200);
    expect(await find('customer-info', id)).toMatchObject({
      asset: ['Sofa', 'Carpet'],
      follows,
      is_active: '0',
    });

    await http().delete(`/delete-customer-info/${id}`).expect(200, 'Deleted');
  });

  it('keeps payments, and the cash that is still with a worker', async () => {
    await anonymous().get('/payments').expect(401);

    const { body: customer } = await http()
      .post('/post-customer-info')
      .send({ zone: 'North', category: 'Home', name: 'E2E Payer' })
      .expect(200);
    const base = {
      customerId: customer._id,
      amount: '1500.50',
      paidAt: '2026-01-05T06:00:00.000Z',
    };
    const add = (data: object) =>
      http()
        .post('/payments')
        .send({ ...base, ...data });

    const transactionId = `e2e${Date.now()}`;
    const { body: bkash } = await add({
      method: 'bkash',
      transactionId: ` ${transactionId} `,
      service: ' Sofa Cleaning ',
      receivedBy: 'Nobody',
    }).expect(201);
    expect(bkash).toMatchObject({
      amount: 1500.5,
      transactionId: transactionId.toUpperCase(),
      service: 'Sofa Cleaning',
      invoiceNo: expect.any(Number),
      receivedBy: null,
      customer: { name: 'E2E Payer' },
    });
    await add({ method: 'bkash', transactionId }).expect(409);

    await add({ method: 'cash', receivedBy: ' ' }).expect(400);
    await add({ method: 'paypal' }).expect(400);
    await add({ method: 'bkash', amount: 0 }).expect(400);
    await add({ method: 'bkash', amount: '1.234' }).expect(400);
    await add({ method: 'bkash', customerId: MISSING_ID }).expect(404);

    const { body: cash } = await add({
      method: 'cash',
      receivedBy: 'Jamal',
    }).expect(201);
    expect(cash).toMatchObject({ receivedBy: 'Jamal', handedOverAt: null });
    expect(cash.invoiceNo).toBeGreaterThan(bkash.invoiceNo);

    const handover = (id: string, handedOver: boolean) =>
      http().patch(`/payments/${id}/handover`).send({ handedOver });
    const { body: handed } = await handover(cash.id, true).expect(200);
    expect(handed.handedOverAt).toEqual(expect.any(String));
    await handover(bkash.id, true).expect(404);

    // No longer cash, so there is no worker and no handover.
    const { body: changed } = await http()
      .patch(`/payments/${cash.id}`)
      .send({ ...base, method: 'nagad' })
      .expect(200);
    expect(changed).toMatchObject({ receivedBy: null, handedOverAt: null });

    await http().delete(`/delete-customer-info/${customer._id}`).expect(409);
    for (const { id } of [bkash, cash]) {
      await http().delete(`/payments/${id}`).expect(204);
    }
    await http().delete(`/delete-customer-info/${customer._id}`).expect(200);
  });

  it('starts a new day at midnight in Bangladesh', () => {
    expect(getBusinessDay(new Date('2026-12-25T17:59:59Z'))).toBe('2026-12-25');
    expect(getBusinessDay(new Date('2026-12-25T18:00:00Z'))).toBe('2026-12-26');
  });

  it('notifies about the follow ups of today', async () => {
    const day = getBusinessDay();
    const midnight = Date.parse(getDayRange(day).start);
    const DAY = 24 * 60 * 60 * 1000;
    const add = async (name: string, time: number) => {
      const { body } = await http()
        .post('/post-customer-info')
        .send({ zone: 'North', category: 'Home', name })
        .expect(200);
      await setDate(body._id, time);
      return body._id as string;
    };
    const setDate = (id: string, time: number) =>
      http()
        .post(`/edit-manager-panel/${id}`)
        .send({
          follows: [{ id: '1', followDate: new Date(time).toISOString() }],
        })
        .expect(200);
    const ids = [
      await add('E2E today', midnight),
      await add('E2E late today', midnight + DAY - 1),
      await add('E2E yesterday', midnight - DAY),
      await add('E2E tomorrow', midnight + DAY),
    ];
    const mine = async () => {
      const { body } = await http().get('/notifications').expect(200);
      expect(body.day).toBe(day);
      return body.followUps
        .filter((item: { customerId: string }) => ids.includes(item.customerId))
        .map((item: { name: string; isRead: boolean }) => [
          item.name,
          item.isRead,
        ]);
    };
    const read = (data: object) =>
      http().post('/notifications/follow-ups/read').send(data);

    expect(await mine()).toEqual([
      ['E2E late today', false],
      ['E2E today', false],
    ]);
    await read({ day, customerId: ids[0] }).expect(204);
    await read({ day, customerId: ids[0] }).expect(204);
    expect(await mine()).toEqual([
      ['E2E late today', false],
      ['E2E today', true],
    ]);
    await read({ day }).expect(204);
    expect((await mine())[0]).toEqual(['E2E late today', true]);
    await read({ day: 'today' }).expect(400);

    // A new date takes it off the list.
    await setDate(ids[0], midnight + 180 * DAY);
    expect(await mine()).toHaveLength(1);
    for (const id of ids) {
      await http().delete(`/delete-customer-info/${id}`).expect(200);
    }
  });

  it('keeps teams, and where they work each day', async () => {
    await anonymous().get('/teams').expect(401);
    await anonymous().get('/jobs?date=2026-01-05').expect(401);

    const name = `E2E team ${Date.now()}`;
    const members = [{ id: '1', name: ' Jamal ', phone: '01700000000' }];
    const { body: team } = await http()
      .post('/teams')
      .send({ name: ` ${name} `, members, isActive: true })
      .expect(201);
    expect(team).toMatchObject({
      name,
      members: [{ id: '1', name: 'Jamal', phone: '01700000000' }],
    });
    await http().post('/teams').send({ name, members: [] }).expect(409);
    await http().post('/teams').send({ name: ' ', members: [] }).expect(400);
    await http()
      .post('/teams')
      .send({ name: 'x', members: [{ id: '1', name: '' }] })
      .expect(400);
    await http()
      .post('/teams')
      .send({ name: 'x', members: Array(5).fill(members[0]) })
      .expect(400);

    const { body: customer } = await http()
      .post('/post-customer-info')
      .send({ zone: 'North', category: 'Home', name: 'E2E Job' })
      .expect(200);
    const job = {
      teamId: team.id,
      customerId: customer._id,
      workDate: '2026-01-05',
      startTime: '09:30',
      address: 'Road 1',
      service: 'Sofa Cleaning',
    };
    const { body: saved } = await http().post('/jobs').send(job).expect(201);
    expect(saved).toMatchObject({
      ...job,
      status: 'planned',
      customer: { name: 'E2E Job' },
    });
    for (const bad of [
      { workDate: '2026-02-31' },
      { workDate: '5/1/2026' },
      { startTime: '25:00' },
      { status: 'lost' },
    ]) {
      await http()
        .post('/jobs')
        .send({ ...job, ...bad })
        .expect(400);
    }
    await http()
      .post('/jobs')
      .send({ ...job, teamId: MISSING_ID })
      .expect(404);

    const onDay = async (date: string) =>
      (await http().get(`/jobs?date=${date}`).expect(200)).body.filter(
        (row: { id: string }) => row.id === saved.id,
      );
    expect(await onDay('2026-01-05')).toHaveLength(1);
    expect(await onDay('2026-01-04')).toHaveLength(0);
    await http().get('/jobs?date=today').expect(400);

    const lastWorkDate = async () =>
      (await find('customer-info', customer._id)).lastWorkDate;
    expect(await lastWorkDate()).toBeNull();
    expect(await find('customer-info', customer._id)).toMatchObject({
      leadStatus: 'Team sent',
      plannedWork: { team: name, workDate: '2026-01-05', startTime: '09:30' },
    });
    await http()
      .patch(`/jobs/${saved.id}`)
      .send({ ...job, workDate: '2026-01-06', status: 'done' })
      .expect(200);
    expect(await lastWorkDate()).toBe('2026-01-06');
    expect(await find('customer-info', customer._id)).toMatchObject({
      leadStatus: 'Completed',
      plannedWork: null,
    });

    // Older work and work that is not done do not change it.
    for (const other of [
      { workDate: '2026-01-02', status: 'done' },
      { workDate: '2026-01-09', status: 'planned' },
      { workDate: '2026-01-10', status: 'cancelled' },
    ]) {
      const { body } = await http()
        .post('/jobs')
        .send({ ...job, ...other })
        .expect(201);
      expect(await lastWorkDate()).toBe('2026-01-06');
      await http().delete(`/jobs/${body.id}`).expect(204);
    }
    expect((await onDay('2026-01-06'))[0].status).toBe('done');

    await http().delete(`/delete-customer-info/${customer._id}`).expect(409);
    await http().delete(`/jobs/${saved.id}`).expect(204);
    expect(await lastWorkDate()).toBeNull();

    // The status follows the work, but only a status that came from work is undone.
    const leadStatus = async () =>
      (await find('customer-info', customer._id)).leadStatus;
    const { body: next } = await http().post('/jobs').send(job).expect(201);
    expect(await leadStatus()).toBe('Team sent');
    await http()
      .patch(`/jobs/${next.id}`)
      .send({ ...job, status: 'cancelled' })
      .expect(200);
    expect(await leadStatus()).toBe('Booked');
    await http()
      .post(`/edit-manager-panel/${customer._id}`)
      .send({ follows: [], leadStatus: 'No answer' });
    await http().delete(`/jobs/${next.id}`).expect(204);
    expect(await leadStatus()).toBe('No answer');
    await http().delete(`/jobs/${next.id}`).expect(404);

    await http().delete(`/delete-customer-info/${customer._id}`).expect(200);
    await http()
      .patch(`/teams/${team.id}`)
      .send({ name, members: [], isActive: false })
      .expect(200);
    await prisma.team.delete({ where: { id: team.id } });
  });

  it('turns a website request into a customer, without a login', async () => {
    const { body: hidden } = await http()
      .post('/post-zone')
      .send({ name: 'E2E hidden zone', details: 'private note' })
      .expect(200);
    await http()
      .post(`/toggle-zone/${hidden._id}`)
      .send({ is_active: '0' })
      .expect(200);

    const { body: options } = await anonymous()
      .get('/quote-request/options')
      .expect(200);
    expect(Object.keys(options)).toEqual(['zones', 'categories', 'services']);
    expect(options.zones).not.toContain('E2E hidden zone');
    await http().delete(`/delete-zone/${hidden._id}`).expect(200);

    const quote = {
      name: 'E2E Visitor',
      phone: '01700000009',
      zone: 'Other',
      category: 'Other',
      service: 'Other',
      address: 'Road 9',
      message: 'Call after 5',
    };
    const send = (changes: object) =>
      anonymous()
        .post('/quote-request')
        .send({ ...quote, ...changes });
    await send({ phone: 'abc' }).expect(400);
    await send({ zone: 'Not a zone' }).expect(400);
    // Extra fields must not reach the database.
    await send({ follows: [{ id: '1' }], isActive: false }).expect(204);

    const { body } = await http().get('/get-customer-info').expect(200);
    const saved = body.AllData.filter(
      (row: { name: string }) => row.name === quote.name,
    );
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      phone: quote.phone,
      details: 'Website request: Other. Call after 5',
      address: [{ add: 'Road 9' }],
      follows: [],
      is_active: '1',
    });

    // The admin is notified, and can mark it as read.
    const mine = async () => {
      const res = await http().get('/notifications').expect(200);
      return {
        unread: res.body.unread as number,
        item: res.body.items.find(
          (item: { customer: { name: string } }) =>
            item.customer.name === quote.name,
        ),
      };
    };
    const before = await mine();
    expect(before.item).toMatchObject({
      service: 'Other',
      readAt: null,
      customer: { name: quote.name, phone: quote.phone, zone: 'Other' },
    });

    const markAll = (until: unknown) =>
      http().post('/notifications/read-all').send({ until });
    await markAll('not a date').expect(400);
    const justBefore = new Date(Date.parse(before.item.createdAt) - 1);
    await markAll(justBefore.toISOString()).expect(204);
    expect((await mine()).item.readAt).toBeNull();

    await http().post(`/notifications/${before.item.id}/read`).expect(204);
    const after = await mine();
    expect(after.item.readAt).not.toBeNull();
    expect(after.unread).toBe(0);

    await http().delete(`/delete-customer-info/${saved[0]._id}`).expect(200);
    expect((await mine()).item).toBeUndefined();
  });

  // Last, because it uses up the limit for the other tests.
  it('accepts many website requests, but not endless ones', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 31; i++) {
      const res = await anonymous().post('/quote-request').send({});
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 20)).not.toContain(429);
    expect(statuses.at(-1)).toBe(429);
  });
});
