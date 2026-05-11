import { ConfigurableModuleBuilder } from '@nestjs/common';
import type { ConfigurableModuleAsyncOptions } from '@nestjs/common';

/**
 * Options used to configure the example module.
 *
 * Replace these fields with the options your own package needs.
 */
export interface NestCoreModuleOptions {
  /**
   * Example feature flag exposed to consumers of the module.
   */
  enabled?: boolean;

  /**
   * Registers the module as a global NestJS module.
   */
  isGlobal?: boolean;
}

/**
 * Async options used to configure the example module with injected providers.
 */
export type NestCoreModuleAsyncOptions = ConfigurableModuleAsyncOptions<NestCoreModuleOptions> & {
  /**
   * Registers the module as a global NestJS module.
   */
  isGlobal?: boolean;
};

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN: NEST_CORE_MODULE_OPTIONS } =
  new ConfigurableModuleBuilder<NestCoreModuleOptions>().setClassMethodName('forRoot').build();
