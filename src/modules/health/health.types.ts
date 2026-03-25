export type HealthResponse = {
  readonly service: 'langbot-api';
  readonly status: 'ok' | 'error';
  readonly database: 'connected' | 'disconnected';
  readonly timestamp: string;
};
