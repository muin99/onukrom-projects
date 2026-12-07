import { Global, Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { DataSource } from 'typeorm';
import dataSource from './data-source.js';

@Injectable()
class DatabaseShutdown implements OnApplicationShutdown {
  async onApplicationShutdown() {
    if (dataSource.isInitialized) await dataSource.destroy();
  }
}

@Global()
@Module({
  providers: [DatabaseShutdown, {
    provide: DataSource,
    useFactory: async () => {
      if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in apps/api/.env');
      return dataSource.initialize();
    },
  }],
  exports: [DataSource],
})
export class DatabaseModule {}
