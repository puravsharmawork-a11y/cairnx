import bcrypt from "bcryptjs";
const COST = 11;
// A real hash compared against when the email is unknown, so response time doesn't reveal which emails exist.
const DUMMY = bcrypt.hashSync("crainx-timing-pad", COST);
export const hashPassword = (p: string) => bcrypt.hash(p, COST);
export async function verifyPassword(plain: string, hash: string | null | undefined) {
  const ok = await bcrypt.compare(plain, hash ?? DUMMY);
  return !!hash && ok;
}
