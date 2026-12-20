// Which build is running, and in which environment. Shown as a small badge in the website and admin headers.
// APP_BUILD is the build number and APP_ENVIRONMENT is the environment name. Both are optional.
export function buildInfo(env = process.env) {
  return {
    build: env.APP_BUILD || 'local',
    environment: env.APP_ENVIRONMENT || 'Local',
  };
}
