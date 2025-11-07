export const afterReadHook = async ({ doc }: any) => {
  const now = new Date();
  const lockUntil = doc.lockUntil ? new Date(doc.lockUntil) : null;
  doc.isLocked = lockUntil && lockUntil > now ? true : false;
  return doc;
};