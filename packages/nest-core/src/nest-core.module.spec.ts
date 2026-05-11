import { Test } from '@nestjs/testing';
import { NestCoreModule } from './nest-core.module';

describe('NestCoreModule', () => {
  it('forRoot compiles', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [NestCoreModule.forRoot({ enabled: true })],
    }).compile();

    expect(moduleRef).toBeDefined();
  });

  it('defaults to a non-global module', () => {
    const dynamicModule = NestCoreModule.forRoot();
    expect(dynamicModule.global).toBe(false);
  });

  it('supports global modules', () => {
    const dynamicModule = NestCoreModule.forRoot({ isGlobal: true });
    expect(dynamicModule.global).toBe(true);
  });

  it('forRootAsync compiles', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        NestCoreModule.forRootAsync({
          useFactory: () => ({ enabled: true }),
        }),
      ],
    }).compile();

    expect(moduleRef).toBeDefined();
  });

  it('forRootAsync supports global modules', () => {
    const dynamicModule = NestCoreModule.forRootAsync({
      isGlobal: true,
      useFactory: () => ({}),
    });
    expect(dynamicModule.global).toBe(true);
  });
});
