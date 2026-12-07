export const socketAuth = (socket, next) => {
  const session = socket.request.session;

  if (!session?.passport?.user) {
    return next(new Error("UNAUTHORIZED"));
  }

  socket.userId = session.passport.user;
  next();
};
