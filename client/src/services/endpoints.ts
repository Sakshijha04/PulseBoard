export const authEndpoints = {
  signIn: "/auth/sign-in",
  signUp: "/auth/sign-up",
  refresh: "/auth/refresh",
  logout: "/auth/logout",
};

export const pollEndpoints = {
  create: "/poll/create",
  myPolls: "/poll/my-polls",
  publish: (pollId: string) => `/poll/publish/${pollId}`,
  analytics: (pollId: string) => `/poll/analytics/${pollId}`,
  publicPoll: (pollId: string) => `/poll/public/${pollId}`,
  protectedPoll: (pollId: string) => `/poll/protected/${pollId}`,
};
