// Steady-state drivetrain model (Level 3-4). Basic mechanics only; all inputs are user-supplied assumptions, NOT a specific tractor.
//  n_w = n_e / i_total ; v_th = 2*pi*r*n_w/60 ; v = v_th*(1-slip)
//  T_w = T_e * i_total * eta ; F_t = T_w / r ; Rr = c_r * m * g
//  F_lim = mu * m * g * f_drive ; F_db = min(F_t, F_lim) - Rr ; P_db = F_db * v ; P_e = T_e * 2*pi*n_e/60
export const G = 9.81
export function sim(p) {
  const i = p.gear * p.final, nW = p.rpm / i, vTh = 2 * Math.PI * p.r * nW / 60, v = vTh * (1 - p.slip / 100)
  const Tw = p.torque * i * p.eta, Ft = Tw / p.r, W = p.mass * G, Rr = p.cr * W, Flim = p.mu * W * p.fdrive
  const Fdb = Math.max(0, Math.min(Ft, Flim) - Rr), Pe = p.torque * 2 * Math.PI * p.rpm / 60
  return { i, nW, vKmh: v * 3.6, Tw, Ft: Ft / 1000, Rr: Rr / 1000, Flim: Flim / 1000, Fdb: Fdb / 1000, Pdb: Fdb * v / 1000, Pe: Pe / 1000, spin: Ft > Flim }
}
