import { DynamicModule, Module } from '@nestjs/common';
import { ConfigurableModuleClass } from './nest-core.builder';
import type { NestCoreModuleAsyncOptions, NestCoreModuleOptions } from './nest-core.builder';

/**
 * Boilerplate NestJS module.
 *
 * It demonstrates the `forRoot` / `forRootAsync` configuration pattern with no
 * business logic. Declare your own `providers` and `exports` here when building
 * a real package.
 */
@Module({})
export class NestCoreModule extends ConfigurableModuleClass {
  static forRoot(options: NestCoreModuleOptions = {}): DynamicModule {
    return {
      ...super.forRoot(options),
      global: options.isGlobal ?? false,
    };
  }

  static forRootAsync(options: NestCoreModuleAsyncOptions): DynamicModule {
    return {
      ...super.forRootAsync(options),
      global: options.isGlobal ?? false,
    };
  }
}
