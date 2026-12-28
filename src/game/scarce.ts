// There was too much of everything. A pot in every corner, three chests down every path, and nobody ever needed to go in a shop.
// So: what's left is worth having, and if you want a flask you can buy one. (Take one out of here, and it's back where it was)
import type { ItemId } from './data';

const list = (s: string): string[] => s.trim().split(/\s+/);
/** Chests that aren't there any more. */
export const FEWER: ReadonlySet<string> = new Set(list(`
  c_deep2 c_gate2 c_plots2 c_wood1 c_wood2
  c_caves2 c_cliff1 c_dunes1 c_dunes2
  c_works1 c_line1 c_line2 c_sidings
  c_back1 c_dots c_sill c_leads1 c_leads2 c_shelf1 c_shelf3
  c_chutes3 c_round1 c_round2 c_last1 c_last3
  c_brolly1 c_brolly2 c_stacks1 c_count
  c_hedge1 c_hedge2 c_office1 c_office3 c_windows1
  c_basket c_dot1 c_dot3 c_sums1 c_sums2 c_farend1`));
/** Things that are still there, and are just what they look like. */
export const PLAIN: ReadonlySet<string> = new Set(list(`
  k_barrel k_sack k_shelf2 h_barrel h_barrel2 h_crate h_pot inn_pot inn_pot2 inn_sack m_teapot m_trunk l_barrel l_sack l_press n_dresser n_jar y_barrel y_sack p_barrel sh_sack s_cupboard s_pot w_crate w_press
  bb_dresser bb_pot bb_trunk cv_crate ch_sack du_barrel du_towel li_barrel li_stove lo_barrel lo_sack lo_jar mj_pot mj_table rl_crate
  cu_seed ln_coal sd_crate te_counter te_jar te_urn th_cupboard th_dresser th_sack
  bk_papers1 bk_papers2 dt_papers dw_crate dw_bands hh_pot le_mug le_hoover mk_desk bs_ticket sl_fly vs_jar vs_ode
  ch_sack2 dl_bottle dl_bones lp_lists rd_milk so_jar so_press
  br_stand lo_brollies lp_sack mb_jar st_weekend st_train
  bt_dresser bt_table cn_bin cn_urn hq_shears lw_counter lw_cupboard lw_table of_intray ov_barrel ov_bench ov_pot sv_bench sv_counter2 wn_crate wn_jar wn_pot wn_sack wn_files
  co_bench dl_brushes fe_tape fe_bowl fe_flower fo_glue fo_sack gy_dresser gy_shelf gy_table sf_sack sf_jar su_change`));
/** There's half as many in it as there used to be. (But there's always one) */
export const half = (bag: Partial<Record<ItemId, number>> = {}): Partial<Record<ItemId, number>> => Object.fromEntries(Object.entries(bag).map(([k, n]) => [k, Math.ceil(n / 2)]));
/** How often whatever you've just seen off has got something in its pockets, next to how often it says. */
export const POCKETS = 0.5;
/** And how much of what they're supposed to be carrying's really there. All of it, to start with: you've not got two bolts to rub together. */
export const PAY = (at: number): number => (at < 12 ? 1 : at < 20 ? 0.85 : at < 40 ? 0.7 : 0.9);
