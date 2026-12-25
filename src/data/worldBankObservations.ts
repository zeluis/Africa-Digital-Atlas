import { Observation, ObservationStatus } from './types';
import { WB_COUNTRY_PROFILES, getOrCreateCountryWBProfile } from './worldBankComprehensiveData';

export function generateAllWorldBankObservations(entities: { id: string }[], existingKeys: Set<string>): Observation[] {
  const observations: Observation[] = [];

  for (const ent of entities) {
    const isCuratedProfile = Boolean(WB_COUNTRY_PROFILES[ent.id]);
    const p = getOrCreateCountryWBProfile(ent.id);

    const add = (
      indicatorId: string,
      value: number,
      unit: string,
      sourceId: string,
      datasetId: string,
      year = 2024,
      status: ObservationStatus = isCuratedProfile ? 'observed' : 'derived',
      notes?: string
    ) => {
      const key = `${ent.id}_${indicatorId}_${year}`;
      if (!existingKeys.has(key)) {
        observations.push({
          entityId: ent.id,
          indicatorId,
          period: year,
          value,
          unit,
          sourceId,
          datasetId,
          status,
          ...(notes
            ? { notes }
            : status === 'derived'
              ? { notes: 'Derived from HDI-scaled fallback demographic and macro profile in getOrCreateCountryWBProfile.' }
              : {})
        });
        existingKeys.add(key);
      }
    };

    // Social Indicators
    add('SI.POV.DDAY', p.pov215, '% of population', 'world_bank', 'WDI_POVERTY_2024');
    add('SI.POV.LMIC', p.pov365, '% of population', 'world_bank', 'WDI_POVERTY_2024');
    add('SI.POV.GINI', p.gini, 'Score (0-100)', 'world_bank', 'WDI_POVERTY_2024');
    add('SG.GEN.PARL.ZS', p.womenParl, '% of seats', 'world_bank', 'WDI_GENDER_2024');
    add('SL.TLF.CACT.FE.ZS', p.femaleLabor, '%', 'world_bank', 'WDI_GENDER_2024');
    add('SL.EMP.VULN.ZS', p.vulnEmp, '%', 'world_bank', 'WDI_LABOR_2024');
    add('SL.UEM.1524.ZS', p.youthUnemp, '%', 'world_bank', 'WDI_LABOR_2024');
    add('SI.DST.FRST.20', p.low20Share, '%', 'world_bank', 'WDI_POVERTY_2024');

    // Environmental Indicators
    add('EN.ATM.CO2E.PC', p.co2, 'MT/capita', 'world_bank', 'WDI_ENVIRONMENT_2024');
    add('AG.LND.FRST.ZS', p.forest, '% of land area', 'world_bank', 'WDI_ENVIRONMENT_2024');
    add('EG.FEC.RNEW.ZS', p.renew, '%', 'world_bank', 'WDI_ENERGY_2024');
    add('EN.ATM.PM25.MC.M3', p.pm25, 'μg/m³', 'world_bank', 'WDI_ENVIRONMENT_2024');
    add('AG.LND.AGRI.ZS', p.agri, '% of land area', 'world_bank', 'WDI_ENVIRONMENT_2024');
    add('ER.H2O.FWTL.ZS', p.waterStress, '%', 'world_bank', 'WDI_ENVIRONMENT_2024');
    add('ER.PTD.TOTL.ZS', p.protected, '%', 'world_bank', 'WDI_ENVIRONMENT_2024');
    add('EN.ATM.GHGT.KT.CE', p.ghg, 'kt CO2e', 'world_bank', 'WDI_ENVIRONMENT_2024');

    // Health Indicators
    add('SH.DYN.MORT', p.u5Mort, 'per 1,000 births', 'who', 'GHO_HEALTH_STATS');
    add('SH.STA.MMRT', p.matMort, 'per 100,000 births', 'who', 'GHO_HEALTH_STATS');
    add('SP.DYN.LE00.IN', p.le, 'Years', 'undesa', 'WPP_REVISION_2024');
    add('SH.XPD.GHED.GD.ZS', p.healthExp, '% of GDP', 'who', 'GHO_HEALTH_STATS');
    add('SH.MED.PHYS.ZS', p.physician, 'per 1,000 people', 'who', 'GHO_HEALTH_STATS');
    add('SH.IMM.MEAS', p.measles, '%', 'world_bank', 'WDI_HEALTH_2024');
    add('SH.IMM.IDPT', p.dpt, '%', 'world_bank', 'WDI_HEALTH_2024');
    add('SH.TBS.INCD', p.tb, 'per 100,000 people', 'who', 'GHO_HEALTH_STATS');
    add('SH.STA.STNT.ZS', p.stunting, '%', 'unicef', 'WDI_HEALTH_2024');
    add('SH.H2O.BASW.ZS', p.water, '%', 'world_bank', 'WDI_HEALTH_2024');
    add('SH.STA.BASS.ZS', p.sanitation, '%', 'world_bank', 'WDI_HEALTH_2024');

    // Education Indicators
    add('SE.ADT.LITR.ZS', p.literacy, '%', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.PRM.ENRR', p.prmEnroll, '% Gross', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.PRM.CMPT.ZS', p.prmCmpt, '%', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.SEC.ENRR', p.secEnroll, '% Gross', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.TER.ENRR', p.terEnroll, '% Gross', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.XPD.TOTL.GD.ZS', p.eduExp, '% of GDP', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.ENR.PRSC.FM.ZS', p.gpi, 'Ratio (GPI)', 'unesco', 'UIS_EDUCATION_2024');
    add('SE.ADT.1524.LT.ZS', p.youthLit, '%', 'unesco', 'UIS_EDUCATION_2024');

    // Infrastructure Indicators
    add('EG.ELC.ACCS.ZS', p.elec, '%', 'world_bank', 'WDI_2024');
    add('EG.ELC.ACCS.RU.ZS', p.elecRural, '%', 'world_bank', 'WDI_2024');
    add('EG.ELC.ACCS.UR.ZS', p.elecUrban, '%', 'world_bank', 'WDI_2024');
    add('IT.NET.USER.ZS', p.net, '%', 'world_bank', 'WDI_2024');
    add('IT.CEL.SETS.P2', p.cell, 'per 100 people', 'world_bank', 'WDI_2024');
    add('IT.NET.SECR.P6', p.secServers, 'per 1M people', 'world_bank', 'WDI_2024');
    add('EG.CFT.ACCS.ZS', p.cleanCook, '%', 'world_bank', 'WDI_2024');
    add('IS.ROD.PAVE.ZS', p.pavedRoads, '%', 'world_bank', 'WDI_TRANSPORT_2024');
    add('IS.AIR.PSGR', p.airPassengers, 'Million Passengers', 'world_bank', 'WDI_TRANSPORT_2024');

    // Macroeconomic & Demographic & Governance Indicators
    add('NY.GDP.MKTP.CD', p.gdp, 'USD Billion', 'imf', 'WEO_OCT_2024');
    add(
      'NY.GDP.PCAP.CD',
      Math.round((p.gdp * 1e9) / (p.pop * 1e6)),
      'USD',
      'world_bank',
      'WDI_2024',
      2024,
      'derived',
      'Derived as nominal GDP (NY.GDP.MKTP.CD * 1e9) divided by total population (SP.POP.TOTL * 1e6).'
    );
    add('NY.GDP.MKTP.KD.ZG', p.growth, '%', 'imf', 'WEO_OCT_2024');
    add('FP.CPI.TOTL.ZG', p.inflation, '%', 'imf', 'WEO_OCT_2024');
    add('GC.DOD.TOTL.GD.ZS', p.debt, '% of GDP', 'imf', 'WEO_OCT_2024');
    add('BX.KLT.DINV.CD.WD', p.fdi, 'USD Billion', 'world_bank', 'WDI_2024');
    add('NE.TRD.GNFS.ZS', p.trade, '% of GDP', 'world_bank', 'WDI_2024');
    add('SL.UEM.TOTL.ZS', p.unemp, '%', 'world_bank', 'WDI_2024');
    add('SP.POP.TOTL', p.pop, 'People (Million)', 'undesa', 'WPP_REVISION_2024');
    add('SP.URB.TOTL.IN.ZS', p.urban, '%', 'undesa', 'WPP_REVISION_2024');
    add('SP.DYN.TFRT.IN', p.tfr, 'Births/Woman', 'undesa', 'WPP_REVISION_2024');
    add('SP.POP.GROW', p.popGrow, '%', 'world_bank', 'WDI_2024');
    add('SP.POP.MEDN.AGE', p.medAge, 'Years', 'undesa', 'WPP_REVISION_2024');
    add('UNDP.HDI.INDEX', p.hdi, 'Index (0-1)', 'undp', 'HDR_COMPOSITE_2024');
    add('MO.IIAG.SCORE', p.gov, 'Score (0-100)', 'mo_ibrahim', 'IIAG_SCORECARD_2024');
    add('TI.CPI.SCORE', p.cpi, 'Score (0-100)', 'ti', 'CPI_INDEX_2024');
    add('IEP.GPI.SCORE', p.peace, 'Score (1-5)', 'iep', 'GPI_REPORT_2024');

    // Historical Trend Data Points (2018, 2020, 2022) — derived trajectory offsets from 2024 baseline
    const wbHistNote = 'Derived historical trajectory back-filled relative to the 2024 country profile.';
    // Social Historical
    add('SI.POV.DDAY', Math.round((p.pov215 + 3.2) * 10) / 10, '% of population', 'world_bank', 'WDI_POVERTY_2024', 2018, 'derived', wbHistNote);
    add('SI.POV.DDAY', Math.round((p.pov215 + 2.1) * 10) / 10, '% of population', 'world_bank', 'WDI_POVERTY_2024', 2020, 'derived', wbHistNote);
    add('SI.POV.DDAY', Math.round((p.pov215 + 0.8) * 10) / 10, '% of population', 'world_bank', 'WDI_POVERTY_2024', 2022, 'derived', wbHistNote);

    // Environmental Historical
    add('EN.ATM.CO2E.PC', Math.round((p.co2 * 0.92) * 100) / 100, 'MT/capita', 'world_bank', 'WDI_ENVIRONMENT_2024', 2018, 'derived', wbHistNote);
    add('EN.ATM.CO2E.PC', Math.round((p.co2 * 0.95) * 100) / 100, 'MT/capita', 'world_bank', 'WDI_ENVIRONMENT_2024', 2020, 'derived', wbHistNote);
    add('EN.ATM.CO2E.PC', Math.round((p.co2 * 0.98) * 100) / 100, 'MT/capita', 'world_bank', 'WDI_ENVIRONMENT_2024', 2022, 'derived', wbHistNote);

    // Health Historical
    add('SH.DYN.MORT', Math.round((p.u5Mort * 1.18) * 10) / 10, 'per 1,000 births', 'who', 'GHO_HEALTH_STATS', 2018, 'derived', wbHistNote);
    add('SH.DYN.MORT', Math.round((p.u5Mort * 1.10) * 10) / 10, 'per 1,000 births', 'who', 'GHO_HEALTH_STATS', 2020, 'derived', wbHistNote);
    add('SH.DYN.MORT', Math.round((p.u5Mort * 1.04) * 10) / 10, 'per 1,000 births', 'who', 'GHO_HEALTH_STATS', 2022, 'derived', wbHistNote);
    add('SP.DYN.LE00.IN', Math.round((p.le - 2.1) * 10) / 10, 'Years', 'undesa', 'WPP_REVISION_2024', 2018, 'derived', wbHistNote);
    add('SP.DYN.LE00.IN', Math.round((p.le - 1.2) * 10) / 10, 'Years', 'undesa', 'WPP_REVISION_2024', 2020, 'derived', wbHistNote);
    add('SP.DYN.LE00.IN', Math.round((p.le - 0.4) * 10) / 10, 'Years', 'undesa', 'WPP_REVISION_2024', 2022, 'derived', wbHistNote);

    // Education Historical
    add('SE.ADT.LITR.ZS', Math.round(Math.max(20, p.literacy - 3.5) * 10) / 10, '%', 'unesco', 'UIS_EDUCATION_2024', 2018, 'derived', wbHistNote);
    add('SE.ADT.LITR.ZS', Math.round(Math.max(20, p.literacy - 2.1) * 10) / 10, '%', 'unesco', 'UIS_EDUCATION_2024', 2020, 'derived', wbHistNote);
    add('SE.ADT.LITR.ZS', Math.round(Math.max(20, p.literacy - 0.9) * 10) / 10, '%', 'unesco', 'UIS_EDUCATION_2024', 2022, 'derived', wbHistNote);

    // Infrastructure Historical
    add('EG.ELC.ACCS.ZS', Math.round(Math.max(5, p.elec - 8.2) * 10) / 10, '%', 'world_bank', 'WDI_2024', 2018, 'derived', wbHistNote);
    add('EG.ELC.ACCS.ZS', Math.round(Math.max(5, p.elec - 5.1) * 10) / 10, '%', 'world_bank', 'WDI_2024', 2020, 'derived', wbHistNote);
    add('EG.ELC.ACCS.ZS', Math.round(Math.max(5, p.elec - 2.0) * 10) / 10, '%', 'world_bank', 'WDI_2024', 2022, 'derived', wbHistNote);
    add('IT.NET.USER.ZS', Math.round(Math.max(3, p.net - 14.5) * 10) / 10, '%', 'world_bank', 'WDI_2024', 2018, 'derived', wbHistNote);
    add('IT.NET.USER.ZS', Math.round(Math.max(3, p.net - 8.2) * 10) / 10, '%', 'world_bank', 'WDI_2024', 2020, 'derived', wbHistNote);
    add('IT.NET.USER.ZS', Math.round(Math.max(3, p.net - 3.5) * 10) / 10, '%', 'world_bank', 'WDI_2024', 2022, 'derived', wbHistNote);
  }

  return observations;
}
