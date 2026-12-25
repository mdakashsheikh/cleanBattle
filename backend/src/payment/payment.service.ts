import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentMethod, type Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { HandoverDto, PaymentDto } from './payment.dto.js';

const include = {
  customer: {
    select: { name: true, phone: true, whatsapp: true, address: true },
  },
} satisfies Prisma.PaymentInclude;

type PaymentRow = Prisma.PaymentGetPayload<{ include: typeof include }>;

/** Prisma returns Decimal, which JSON would turn into a string. */
const toPaymentResponse = (row: PaymentRow) => ({
  ...row,
  amount: row.amount.toNumber(),
});

/** Keeps only the fields that belong to the payment method. */
function toData({
  transactionId,
  receivedBy,
  service,
  note,
  ...dto
}: PaymentDto) {
  const isCash = dto.method === PaymentMethod.cash;
  return {
    ...dto,
    // Upper case, so the same id typed differently still counts as the same.
    transactionId: (!isCash && transactionId?.toUpperCase()) || null,
    receivedBy: (isCash && receivedBy) || null,
    service: service || null,
    note: note || null,
  };
}

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const rows = await this.prisma.payment.findMany({
      orderBy: [{ paidAt: 'desc' }, { createdAt: 'desc' }],
      include,
    });
    return rows.map(toPaymentResponse);
  }

  async create(dto: PaymentDto) {
    await this.requireCustomer(dto.customerId);
    return toPaymentResponse(
      await this.prisma.payment.create({ data: toData(dto), include }),
    );
  }

  async update(id: string, dto: PaymentDto) {
    await this.requireCustomer(dto.customerId);
    const isCash = dto.method === PaymentMethod.cash;
    return toPaymentResponse(
      await this.prisma.payment.update({
        where: { id },
        data: { ...toData(dto), ...(!isCash && { handedOverAt: null }) },
        include,
      }),
    );
  }

  async remove(id: string) {
    await this.prisma.payment.delete({ where: { id } });
  }

  /** The worker gave the cash to the office, or that was marked by mistake. */
  async setHandedOver(id: string, { handedOver }: HandoverDto) {
    return toPaymentResponse(
      await this.prisma.payment.update({
        where: { id, method: PaymentMethod.cash },
        data: { handedOverAt: handedOver ? new Date() : null },
        include,
      }),
    );
  }

  private async requireCustomer(id: string) {
    if (!(await this.prisma.customerInfo.count({ where: { id } }))) {
      throw new NotFoundException('Customer not found');
    }
  }
}
