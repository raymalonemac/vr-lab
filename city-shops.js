/* to come: for now every shop is plain lit glass */
export function shopFronts(K) {
  const { C } = K;
  for (const s of K.shops) { if (s.side < 0) K.wall('gshop', s.x0, s.zf, s.x1, s.zf, 0, C.GF, C.BAY * 4, C.GF); else K.wall('gshop', s.x1, s.zf, s.x0, s.zf, 0, C.GF, C.BAY * 4, C.GF); }
  return {};
}
