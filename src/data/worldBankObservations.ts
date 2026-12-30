import { Observation, ObservationStatus } from './types';
import { WB_COUNTRY_PROFILES, getOrCreateCountryWBProfile } from './worldBankComprehensiveData';
import { createTupleObservationEmitter, type ObservationTupleGroup } from './observationEmitter';

export function generateAllWorldBankObservations(entities: { id: string }[], existingKeys: Set<string>): Observation[] {
  const observations: Observation[] = [];
  const r1 = (v: number) => Math.round(v * 10) / 10;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const U_PCT = '%';
  const U_POP = '% of population';
  const U_SCORE = 'Score (0-100)';
  const U_LAND = '% of land area';
  const U_GDP = '% of GDP';
  const U_GROSS = '% Gross';
  const U_YRS = 'Years';
  const WB = 'world_bank';
  const DERIVED_NOTE = 'Derived from HDI-scaled fallback demographic and macro profile in getOrCreateCountryWBProfile.';
  const HIST_NOTE = 'Derived historical trajectory back-filled relative to the 2024 country profile.';

  for (const ent of entities) {
    const isCuratedProfile = Boolean(WB_COUNTRY_PROFILES[ent.id]);
    const p = getOrCreateCountryWBProfile(ent.id);

    const { emit, emitGroups } = createTupleObservationEmitter({
      entityId: ent.id,
      existingKeys,
      observations,
      defaultStatus: isCuratedProfile ? 'observed' : 'derived',
      derivedNote: DERIVED_NOTE,
    });

    const add = (
      indicatorId: string,
      value: number,
      unit: string,
      sourceId: string,
      datasetId: string,
      year = 2024,
      status: ObservationStatus = isCuratedProfile ? 'observed' : 'derived',
      notes?: string
    ) => emit(indicatorId, value, unit, sourceId, datasetId, year, status, notes);

    const groups: ObservationTupleGroup[] = [
      [WB, 'WDI_POVERTY_2024', [
        ['SI.POV.DDAY', p.pov215, U_POP],
        ['SI.POV.LMIC', p.pov365, U_POP],
        ['SI.POV.GINI', p.gini, U_SCORE],
        ['SI.DST.FRST.20', p.low20Share, U_PCT],
      ]],
      [WB, 'WDI_GENDER_2024', [
        ['SG.GEN.PARL.ZS', p.womenParl, '% of seats'],
        ['SL.TLF.CACT.FE.ZS', p.femaleLabor, U_PCT],
      ]],
      [WB, 'WDI_LABOR_2024', [
        ['SL.EMP.VULN.ZS', p.vulnEmp, U_PCT],
        ['SL.UEM.1524.ZS', p.youthUnemp, U_PCT],
      ]],
      [WB, 'WDI_ENVIRONMENT_2024', [
        ['EN.ATM.CO2E.PC', p.co2, 'MT/capita'],
        ['AG.LND.FRST.ZS', p.forest, U_LAND],
        ['EN.ATM.PM25.MC.M3', p.pm25, 'μg/m³'],
        ['AG.LND.AGRI.ZS', p.agri, U_LAND],
        ['ER.H2O.FWTL.ZS', p.waterStress, U_PCT],
        ['ER.PTD.TOTL.ZS', p.protected, U_PCT],
        ['EN.ATM.GHGT.KT.CE', p.ghg, 'kt CO2e'],
      ]],
      [WB, 'WDI_ENERGY_2024', [['EG.FEC.RNEW.ZS', p.renew, U_PCT]]],
      ['who', 'GHO_HEALTH_STATS', [
        ['SH.DYN.MORT', p.u5Mort, 'per 1,000 births'],
        ['SH.STA.MMRT', p.matMort, 'per 100,000 births'],
        ['SH.XPD.GHED.GD.ZS', p.healthExp, U_GDP],
        ['SH.MED.PHYS.ZS', p.physician, 'per 1,000 people'],
        ['SH.TBS.INCD', p.tb, 'per 100,000 people'],
      ]],
      ['undesa', 'WPP_REVISION_2024', [
        ['SP.DYN.LE00.IN', p.le, U_YRS],
        ['SP.POP.TOTL', p.pop, 'People (Million)'],
        ['SP.URB.TOTL.IN.ZS', p.urban, U_PCT],
        ['SP.DYN.TFRT.IN', p.tfr, 'Births/Woman'],
        ['SP.POP.MEDN.AGE', p.medAge, U_YRS],
      ]],
      [WB, 'WDI_HEALTH_2024', [
        ['SH.IMM.MEAS', p.measles, U_PCT],
        ['SH.IMM.IDPT', p.dpt, U_PCT],
        ['SH.H2O.BASW.ZS', p.water, U_PCT],
        ['SH.STA.BASS.ZS', p.sanitation, U_PCT],
      ]],
      ['unicef', 'WDI_HEALTH_2024', [['SH.STA.STNT.ZS', p.stunting, U_PCT]]],
      ['unesco', 'UIS_EDUCATION_2024', [
        ['SE.ADT.LITR.ZS', p.literacy, U_PCT],
        ['SE.PRM.ENRR', p.prmEnroll, U_GROSS],
        ['SE.PRM.CMPT.ZS', p.prmCmpt, U_PCT],
        ['SE.SEC.ENRR', p.secEnroll, U_GROSS],
        ['SE.TER.ENRR', p.terEnroll, U_GROSS],
        ['SE.XPD.TOTL.GD.ZS', p.eduExp, U_GDP],
        ['SE.ENR.PRSC.FM.ZS', p.gpi, 'Ratio (GPI)'],
        ['SE.ADT.1524.LT.ZS', p.youthLit, U_PCT],
      ]],
      [WB, 'WDI_2024', [
        ['EG.ELC.ACCS.ZS', p.elec, U_PCT],
        ['EG.ELC.ACCS.RU.ZS', p.elecRural, U_PCT],
        ['EG.ELC.ACCS.UR.ZS', p.elecUrban, U_PCT],
        ['IT.NET.USER.ZS', p.net, U_PCT],
        ['IT.CEL.SETS.P2', p.cell, 'per 100 people'],
        ['IT.NET.SECR.P6', p.secServers, 'per 1M people'],
        ['EG.CFT.ACCS.ZS', p.cleanCook, U_PCT],
        ['BX.KLT.DINV.CD.WD', p.fdi, 'USD Billion'],
        ['NE.TRD.GNFS.ZS', p.trade, U_GDP],
        ['SL.UEM.TOTL.ZS', p.unemp, U_PCT],
        ['SP.POP.GROW', p.popGrow, U_PCT],
      ]],
      [WB, 'WDI_TRANSPORT_2024', [
        ['IS.ROD.PAVE.ZS', p.pavedRoads, U_PCT],
        ['IS.AIR.PSGR', p.airPassengers, 'Million Passengers'],
      ]],
      ['imf', 'WEO_OCT_2024', [
        ['NY.GDP.MKTP.CD', p.gdp, 'USD Billion'],
        ['NY.GDP.MKTP.KD.ZG', p.growth, U_PCT],
        ['FP.CPI.TOTL.ZG', p.inflation, U_PCT],
        ['GC.DOD.TOTL.GD.ZS', p.debt, U_GDP],
      ]],
      ['undp', 'HDR_COMPOSITE_2024', [['UNDP.HDI.INDEX', p.hdi, 'Index (0-1)']]],
      ['mo_ibrahim', 'IIAG_SCORECARD_2024', [['MO.IIAG.SCORE', p.gov, U_SCORE]]],
      ['ti', 'CPI_INDEX_2024', [['TI.CPI.SCORE', p.cpi, U_SCORE]]],
      ['iep', 'GPI_REPORT_2024', [['IEP.GPI.SCORE', p.peace, 'Score (1-5)']]],
    ];
    emitGroups(groups);

    add(
      'NY.GDP.PCAP.CD',
      Math.round((p.gdp * 1e9) / (p.pop * 1e6)),
      'USD',
      WB,
      'WDI_2024',
      2024,
      'derived',
      'Derived as nominal GDP (NY.GDP.MKTP.CD * 1e9) divided by total population (SP.POP.TOTL * 1e6).'
    );

    const hist: Array<[string, string, string, string, [number, number, number]]> = [
      ['SI.POV.DDAY', U_POP, WB, 'WDI_POVERTY_2024', [r1(p.pov215 + 3.2), r1(p.pov215 + 2.1), r1(p.pov215 + 0.8)]],
      ['EN.ATM.CO2E.PC', 'MT/capita', WB, 'WDI_ENVIRONMENT_2024', [r2(p.co2 * 0.92), r2(p.co2 * 0.95), r2(p.co2 * 0.98)]],
      ['SH.DYN.MORT', 'per 1,000 births', 'who', 'GHO_HEALTH_STATS', [r1(p.u5Mort * 1.18), r1(p.u5Mort * 1.1), r1(p.u5Mort * 1.04)]],
      ['SP.DYN.LE00.IN', U_YRS, 'undesa', 'WPP_REVISION_2024', [r1(p.le - 2.1), r1(p.le - 1.2), r1(p.le - 0.4)]],
      ['SE.ADT.LITR.ZS', U_PCT, 'unesco', 'UIS_EDUCATION_2024', [r1(Math.max(20, p.literacy - 3.5)), r1(Math.max(20, p.literacy - 2.1)), r1(Math.max(20, p.literacy - 0.9))]],
      ['EG.ELC.ACCS.ZS', U_PCT, WB, 'WDI_2024', [r1(Math.max(5, p.elec - 8.2)), r1(Math.max(5, p.elec - 5.1)), r1(Math.max(5, p.elec - 2))]],
      ['IT.NET.USER.ZS', U_PCT, WB, 'WDI_2024', [r1(Math.max(3, p.net - 14.5)), r1(Math.max(3, p.net - 8.2)), r1(Math.max(3, p.net - 3.5))]],
    ];
    for (const [indId, unit, src, ds, vals] of hist) {
      add(indId, vals[0], unit, src, ds, 2018, 'derived', HIST_NOTE);
      add(indId, vals[1], unit, src, ds, 2020, 'derived', HIST_NOTE);
      add(indId, vals[2], unit, src, ds, 2022, 'derived', HIST_NOTE);
    }
  }

  return observations;
}
