import { Observation, ObservationStatus } from './types';
import { createTupleObservationEmitter, type ObservationTupleGroup } from './observationEmitter';

// Seed detailed observations across all 54 African countries for all 17 External APIs
export function generateExternalApisObservations(entities: { id: string; name: string }[], existingKeys: Set<string>): Observation[] {
  const observations: Observation[] = [];
  const cl = (lo: number, hi: number, v: number) => Math.min(hi, Math.max(lo, v));
  const r1 = (v: number) => Math.round(v * 10) / 10;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const rn = Math.round;
  const U_SCORE = 'Score (0-100)';
  const U_PCT = '%';
  const U_GDP = '% of GDP';
  const U_BN = 'USD Billion';
  const U_CPIA = 'Score (1-6)';
  const EST_NOTE = 'Deterministic model estimate calibrated from country governance, macro, and structural baseline.';
  const HIST_NOTE = 'Derived historical trajectory anchored to 2024 estimated country baseline.';

  for (const ent of entities) {
    const id = ent.id;
    let seed = 0;
    for (let i = 0; i < id.length; i++) {
      seed = (seed << 5) - seed + id.charCodeAt(i);
    }
    const ps = (offset = 0) => {
      const x = Math.sin(seed + offset) * 10000;
      return x - Math.floor(x);
    };

    const isHigh = ['MUS', 'CPV', 'BWA', 'SYC', 'NAM', 'GHA', 'SEN', 'RWA', 'TUN', 'MAR', 'ZAF'].includes(id);
    const isFrag = ['SSD', 'SOM', 'CAF', 'TCD', 'SDN', 'BDI', 'COD', 'MLI', 'BFA', 'NER'].includes(id);
    const isOil = ['NGA', 'AGO', 'DZA', 'LBY', 'COG', 'GNQ', 'GAB'].includes(id);

    // 1. FH_FIW
    const fiwTotal = cl(7, 96, rn((isHigh ? 75 : isFrag ? 12 : 38) + ps(1) * (isHigh ? 20 : isFrag ? 18 : 28)));
    const fiwPR = cl(1, 40, rn(fiwTotal * 0.42));
    const fiwCL = cl(5, 60, fiwTotal - fiwPR);
    const fiwStatus = fiwTotal >= 70 ? 3 : fiwTotal >= 35 ? 2 : 1;

    // 2. WGI
    const base = (isHigh ? 65 : isFrag ? 8 : 32) + ps(2) * (isHigh ? 25 : isFrag ? 18 : 30);
    const wgiGE = cl(5, 95, r1(base + (ps(5) - 0.5) * 15));

    // 4. WB Gender
    const flfpBase = ['RWA', 'MOZ', 'MDG', 'TZA', 'AGO'].includes(id) ? 78 : ['DZA', 'EGY', 'TUN', 'MAR'].includes(id) ? 22 : 55;
    const parlBase = id === 'RWA' ? 61.3 : id === 'SEN' ? 43.6 : id === 'ZAF' ? 45.8 : isHigh ? 32 : 18;

    // 8. WHO GHO
    const uhc = cl(25, 82, rn((isHigh ? 68 : isFrag ? 34 : 50) + ps(26) * 14));
    const malBase = ['DZA', 'TUN', 'EGY', 'MAR', 'MUS', 'SYC'].includes(id) ? 0 : isFrag ? 280 : 140;

    // 10. PIP
    const pip215 = cl(0.2, 82, rn((isHigh ? 6.5 : isFrag ? 58 : 28.4) + ps(35) * 100) / 10);
    const pip365 = cl(1.8, 94, r1(pip215 + 24.5 + ps(36) * 10));

    // 13. UN Comtrade
    const tradeIntra = r1(Math.max(0.1, (isOil ? 4.8 : isHigh ? 3.2 : 1.1) + ps(46) * 3));

    // 15. WB CPIA
    const cpia = r1(Math.max(1.8, (isHigh ? 4.2 : isFrag ? 2.4 : 3.4) + (ps(54) - 0.5) * 0.6));
    const cpiaSub = (k: number) => r1(Math.max(1.8, cpia + (ps(k) - 0.5) * 0.5));

    const { emit, emitGroups } = createTupleObservationEmitter({
      entityId: id,
      existingKeys,
      observations,
      defaultStatus: 'estimated',
      defaultNote: EST_NOTE,
    });

    const add = (
      indId: string,
      val: number,
      unit: string,
      srcId: string,
      dsId: string,
      yr = 2024,
      status: ObservationStatus = 'estimated',
      notes = EST_NOTE
    ) => emit(indId, val, unit, srcId, dsId, yr, status, notes);

    const groups: ObservationTupleGroup[] = [
      ['fh_fiw', 'FH_FIW_2024', [
        ['FH.FIW.TOTAL', fiwTotal, U_SCORE],
        ['FH.FIW.PR', fiwPR, 'Score (0-40)'],
        ['FH.FIW.CL', fiwCL, 'Score (0-60)'],
        ['FH.FIW.STATUS', fiwStatus, 'Status Level (1-3)'],
      ]],
      ['wgi', 'WGI_2024', [
        ['WGI.VA.PER', cl(5, 95, r1(base + (ps(3) - 0.5) * 15)), U_PCT],
        ['WGI.PS.PER', cl(3, 95, r1(base + (isFrag ? -15 : isHigh ? 12 : 0) + (ps(4) - 0.5) * 12)), U_PCT],
        ['WGI.GE.PER', wgiGE, U_PCT],
        ['WGI.RQ.PER', cl(5, 95, r1(base + (ps(6) - 0.5) * 15)), U_PCT],
        ['WGI.RL.PER', cl(4, 95, r1(base + (ps(7) - 0.5) * 15)), U_PCT],
        ['WGI.CC.PER', cl(4, 95, r1(base + (ps(8) - 0.5) * 15)), U_PCT],
      ]],
      ['aii', 'AII_2024', [
        ['AII.RULE.LAW', cl(12, 94, rn(base * 0.9 + ps(9) * 10)), U_SCORE],
        ['AII.PUB.INTEG', cl(10, 92, rn(base * 0.85 + ps(10) * 12)), U_SCORE],
        ['AII.ANTICORR', cl(8, 90, rn(base * 0.82 + ps(11) * 14)), U_SCORE],
      ]],
      ['wb_gender', 'WBL_REPORT_2024', [['WB.GEN.WBL', cl(35, 95, rn((isHigh ? 82 : isFrag ? 45 : 68) + ps(12) * 15)), U_SCORE]]],
      ['wb_gender', 'WDI_GENDER_2024', [
        ['WB.GEN.FLFP', cl(16, 88, rn(flfpBase + ps(13) * 12)), U_PCT],
        ['WB.GEN.PARL', cl(3, 62, rn(parlBase + (ps(14) - 0.5) * 10)), '% of seats'],
        ['WB.GEN.SECR', cl(65, 108, rn((isHigh ? 98 : isFrag ? 72 : 88) + ps(15) * 12)), U_PCT],
      ]],
      ['wbg_scorecard', 'WBG_CS_2024', [
        ['WBG.CS.CLIM.RESIL', r1(Math.max(0.1, (isFrag ? 0.8 : isOil ? 2.5 : 1.8) + ps(16) * 4)), 'Million People'],
        ['WBG.CS.PRIV.CAP', r2(Math.max(0.05, (isHigh ? 1.2 : isOil ? 2.1 : 0.4) + ps(17) * 1.5)), U_BN],
        ['WBG.CS.CRISIS.PREP', cl(18, 92, rn((isHigh ? 74 : isFrag ? 26 : 48) + ps(18) * 14)), U_SCORE],
        ['WBG.CS.JOB.CREAT', rn(Math.max(10, (isOil ? 180 : 65) + ps(19) * 150)), 'Thousands'],
      ]],
      ['gsap', 'GSAP_2024', [
        ['GSAP.CIT.ENGAGE', cl(18, 88, rn((isHigh ? 72 : isFrag ? 25 : 46) + ps(20) * 16)), U_SCORE],
        ['GSAP.COMM.HEALTH', cl(15, 94, rn((isHigh ? 78 : isFrag ? 32 : 54) + ps(21) * 18)), U_PCT],
        ['GSAP.GRIEV.REDRESS', cl(20, 92, rn((isHigh ? 76 : isFrag ? 28 : 52) + ps(22) * 18)), U_PCT],
      ]],
      ['spid', 'SPID_2024', [
        ['SPID.SSN.COV', cl(4, 88, rn((isHigh ? 58 : isFrag ? 12 : 28) + ps(23) * 18)), U_PCT],
        ['SPID.ALMP.PART', cl(2, 42, rn((isHigh ? 22 : 8) + ps(24) * 10)), U_PCT],
        ['SPID.CASH.TRANS', cl(5, 75, rn((isHigh ? 48 : isFrag ? 18 : 32) + ps(25) * 16)), U_PCT],
      ]],
      ['who_gho', 'WHO_GHO_2024', [
        ['WHO.GHO.UHC.SCI', uhc, U_SCORE],
        ['WHO.GHO.NCD.MORT', cl(12, 38, rn((isFrag ? 26 : 18) + ps(27) * 80) / 10), U_PCT],
        ['WHO.GHO.PHYS.DENS', r1(Math.max(0.2, (isHigh ? 8.5 : isFrag ? 0.8 : 2.8) + ps(28) * 4)), 'per 10k people'],
        ['WHO.GHO.NURS.DENS', r1(Math.max(1.2, (isHigh ? 28 : isFrag ? 4.5 : 12) + ps(29) * 8)), 'per 10k people'],
        ['WHO.GHO.MAL.INC', r1(Math.max(0, malBase + ps(30) * 80)), 'per 1k at risk'],
      ]],
      ['unesco_uis', 'UIS_EDU_2024', [
        ['UIS.LEARN.POV', cl(18, 95, rn((isHigh ? 45 : isFrag ? 88 : 72) + ps(31) * 12)), U_PCT],
        ['UIS.OOS.RATE.PRIM', cl(1.2, 68, rn((isHigh ? 4.5 : isFrag ? 42 : 16.5) + ps(32) * 80) / 10), U_PCT],
        ['UIS.STEM.GRAD', cl(8, 38, rn((isHigh ? 26 : 16) + ps(33) * 8)), '% of graduates'],
        ['UIS.PUPIL.TEACH', cl(16, 78, rn((isHigh ? 24 : isFrag ? 56 : 38) + ps(34) * 12)), 'Pupils/Teacher'],
      ]],
      ['wb_pip', 'WB_PIP_2024', [
        ['WB.PIP.POV215', pip215, '% of population'],
        ['WB.PIP.POV365', pip365, '% of population'],
        ['WB.PIP.POV685', cl(8.5, 98, r1(pip365 + 18.2 + ps(37) * 8)), '% of population'],
        ['WB.PIP.POVGAP', r1(Math.max(0.1, pip215 * 0.38)), U_PCT],
        ['WB.PIP.PALMA', r1(Math.max(1.1, (isHigh ? 1.8 : 3.2) + ps(38) * 1.5)), 'Ratio'],
      ]],
      ['wb_aspire', 'WB_ASPIRE_2024', [
        ['ASPIRE.ASST.ADEQ', cl(4, 48, rn((isHigh ? 28 : 12) + ps(39) * 10)), U_PCT],
        ['ASPIRE.BEN.Q1', cl(12, 72, rn((isHigh ? 52 : 28) + ps(40) * 16)), '% of transfers'],
        ['ASPIRE.SOC.INSUR', cl(2, 68, rn((isHigh ? 42 : 11) + ps(41) * 12)), U_PCT],
      ]],
      ['wb_ids', 'WB_IDS_2024', [
        ['WB.IDS.DOD.TOTL', r1(Math.max(0.8, (isOil ? 42 : isHigh ? 12.5 : 8.5) + ps(42) * 25)), U_BN],
        ['WB.IDS.SVC.XPT', cl(3.5, 45, rn((isFrag ? 22 : 12.5) + ps(43) * 80) / 10), '% of exports'],
        ['WB.IDS.CONC.SHAR', cl(8, 85, rn((isFrag ? 62 : 32) + ps(44) * 18)), '% of debt'],
        ['WB.IDS.PV.GNI', cl(14, 88, rn((isFrag ? 54 : 32) + ps(45) * 14)), '% of GNI'],
      ]],
      ['un_comtrade', 'UN_COMTRADE_2024', [
        ['UNCT.TRADE.INTRA', tradeIntra, U_BN],
        ['UNCT.AGRI.BAL', rn((isFrag ? -450 : isOil ? -1200 : 350) + ps(47) * 800), 'USD Million'],
        ['UNCT.HITECH.EXP', r1(Math.max(0.5, (isHigh ? 8.5 : 2.1) + ps(48) * 4)), '% of exports'],
        ['UNCT.DIV.INDEX', r2(Math.max(0.28, (isOil ? 0.88 : isHigh ? 0.52 : 0.72) + (ps(49) - 0.5) * 0.1)), 'Index (0-1)'],
      ]],
      ['imf_weo', 'IMF_WEO_OCT_2024', [
        ['IMF.WEO.GGXWDG_NGDP', r1(Math.max(18, (isFrag ? 78 : isHigh ? 52 : 64) + ps(51) * 24)), U_GDP],
        ['IMF.WEO.BCA_NGDPD', r1((isOil ? 2.5 : -6.8) + (ps(52) - 0.5) * 4.5), U_GDP],
        ['IMF.WEO.PCPIPCH', r1(Math.max(1.5, (isFrag ? 24.5 : isHigh ? 4.2 : 8.5) + ps(53) * 8)), U_PCT],
      ]],
      ['wb_cpia', 'WB_CPIA_2024', [
        ['WB.CPIA.OVERALL', cpia, U_CPIA],
        ['WB.CPIA.ECON.MGT', cpiaSub(55), U_CPIA],
        ['WB.CPIA.STRUCT', cpiaSub(56), U_CPIA],
        ['WB.CPIA.SOC.INCL', cpiaSub(57), U_CPIA],
        ['WB.CPIA.PUB.SECT', cpiaSub(58), U_CPIA],
      ]],
      ['wb_climate', 'WB_CCKP_CMIP6', [['WB.CLIM.TEMP.ANOM', r1(1.6 + ps(59) * 0.9), '°C Anomaly']]],
      ['wb_climate', 'WB_CCKP_HIST', [['WB.CLIM.PRECIP.VAR', r1(18.5 + ps(60) * 14.5), '% Variability']]],
      ['wb_climate', 'ND_GAIN_2024', [['WB.CLIM.VULN.NDGAIN', cl(24, 88, rn((isFrag ? 68 : isHigh ? 38 : 52) + ps(61) * 12)), U_SCORE]]],
      ['wb_climate', 'IRENA_RENEW_2024', [['WB.CLIM.RENEW.CAP', cl(4, 96, rn((['ETH', 'COD', 'KEN', 'UGA', 'ZMB'].includes(id) ? 86 : isOil ? 12 : 45) + ps(62) * 16)), '% of capacity']]],
    ];
    emitGroups(groups);

    add(
      'IMF.WEO.NGDP_RPCH_F25',
      r1((isFrag ? 2.5 : isHigh ? 4.8 : 4.2) + (ps(50) - 0.5) * 2.5),
      U_PCT,
      'imf_weo',
      'IMF_WEO_OCT_2024',
      2025,
      'forecast',
      '2025 real GDP growth projection derived from IMF WEO baseline tier and country profile.'
    );

    const hist: Array<[string, number, string, string, string, number]> = [
      ['FH.FIW.TOTAL', cl(5, 98, rn(fiwTotal + (ps(63) - 0.5) * 6)), U_SCORE, 'fh_fiw', 'FH_FIW_2024', 2020],
      ['FH.FIW.TOTAL', cl(5, 98, rn(fiwTotal + (ps(64) - 0.5) * 4)), U_SCORE, 'fh_fiw', 'FH_FIW_2024', 2022],
      ['WGI.GE.PER', cl(3, 98, r1(wgiGE - 2.5 + ps(65) * 4)), U_PCT, 'wgi', 'WGI_2024', 2020],
      ['WGI.GE.PER', cl(3, 98, r1(wgiGE - 1.2 + ps(66) * 3)), U_PCT, 'wgi', 'WGI_2024', 2022],
      ['WHO.GHO.UHC.SCI', cl(20, 90, rn(uhc - 3.8)), U_SCORE, 'who_gho', 'WHO_GHO_2024', 2020],
      ['WHO.GHO.UHC.SCI', cl(20, 90, rn(uhc - 1.5)), U_SCORE, 'who_gho', 'WHO_GHO_2024', 2022],
      ['WB.PIP.POV215', cl(0.1, 90, r1(pip215 + 2.8)), '% of population', 'wb_pip', 'WB_PIP_2024', 2020],
      ['WB.PIP.POV215', cl(0.1, 90, r1(pip215 + 1.2)), '% of population', 'wb_pip', 'WB_PIP_2024', 2022],
      ['UNCT.TRADE.INTRA', r1(Math.max(0.05, tradeIntra * 0.82)), U_BN, 'un_comtrade', 'UN_COMTRADE_2024', 2020],
      ['UNCT.TRADE.INTRA', r1(Math.max(0.08, tradeIntra * 0.94)), U_BN, 'un_comtrade', 'UN_COMTRADE_2024', 2022],
    ];
    for (const [indId, val, unit, src, ds, yr] of hist) add(indId, val, unit, src, ds, yr, 'derived', HIST_NOTE);
  }

  return observations;
}
