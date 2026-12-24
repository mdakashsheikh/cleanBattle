import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { MasterDataService } from '../master-data.service.js';

@Injectable()
export class PotentialCustomerService extends MasterDataService {
  constructor(prisma: PrismaService) {
    super(prisma.potentialCustomer);
  }
}
