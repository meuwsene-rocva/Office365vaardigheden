(function (global) {
  'use strict';

  const SUPPORTED_VARIANTS = Object.freeze(['A', 'B']);

  function safeString(val) {
    if (typeof val === 'string') {
      return val;
    }
    if (val === null || val === undefined || typeof val === 'symbol') {
      return '';
    }
    try {
      return String(val);
    } catch (_err) {
      return '';
    }
  }

  function cloneDeep(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function normalizeVariant(raw) {
    const clean = safeString(raw).trim().toUpperCase();
    return clean === 'B' ? 'B' : 'A';
  }

  function parseVariantFromSearch(searchInput) {
    const rawSearch =
      typeof searchInput === 'string'
        ? searchInput
        : (typeof global.location !== 'undefined' && global.location && typeof global.location.search === 'string'
            ? global.location.search
            : '');
    if (!rawSearch) {
      return 'A';
    }
    try {
      const params = new URLSearchParams(rawSearch);
      return normalizeVariant(params.get('variant'));
    } catch (_err) {
      return 'A';
    }
  }

  // Parallel Variant B metadata for all 25 Week-5 Praktijkproeven
  const VARIANT_B_LESSONS = Object.freeze({
    'n1-basis-w5': Object.freeze({
      company: 'Buurthuis IJ-Oever',
      subtitle: 'Herkansing Variant B: Afdelingsborrel-budget in Excel (=SOM / =GEMIDDELDE) en korte voorsteldia in PowerPoint (≥ 80%).',
      docTag: 'VariantB_IJOever',
      senderDomain: 'ijoever-westpoort.nl',
      senderName: 'Karim El Mansouri',
      phishDomain: 'alert-m365-verificatie.invalid',
      piiName: 'M. Bakker',
      piiBsn: '412895630',
      piiPhone: '06-77339911',
      piiIban: 'NL64INGB0004829104',
      piiEmail: 'm.bakker@prive-post.example',
    }),
    'n2-word-w5': Object.freeze({
      company: 'Logistiek Hub IJ-Kade',
      subtitle: 'Herkansing Variant B: BPV-werkverslag voor Logistiek Hub IJ-Kade opmaken met stijlen, tabel, alt-tekst, paginanummers en PDF-export.',
      docTag: 'IJ_Kade_VariantB',
      senderDomain: 'ijkade-logistiek.nl',
      senderName: 'Nadia Benali',
    }),
    'n2-excel-w5': Object.freeze({
      company: 'Koffiebar Westpoort Plaza',
      subtitle: 'Herkansing Variant B: Nieuwe verkoopcijfers en weekbudget van Koffiebar Westpoort Plaza berekenen, sorteren en in een grafiek zetten.',
      docTag: 'WestpoortPlaza_VariantB',
    }),
    'n2-powerpoint-w5': Object.freeze({
      company: 'Sportcentrum Havenkwartier',
      subtitle: 'Herkansing Variant B: BPV-stagepresentatie voor Sportcentrum Havenkwartier met 3 dia’s, ROCvA-thema, alt-tekst, notities en PDF.',
      docTag: 'Havenkwartier_VariantB',
    }),
    'n2-outlook-w5': Object.freeze({
      company: 'Receptie Medisch Centrum Noord',
      subtitle: 'Herkansing Variant B: Middagdienst aan de balie van Medisch Centrum Noord met phishingmelding, BCC-klantenmail en balieoverleg.',
      docTag: 'MCNoord_VariantB',
      senderDomain: 'mc-noord-stage.nl',
      senderName: 'Tessa Vermeer',
      phishDomain: 'beveiliging-postvak-spoed.invalid',
    }),
    'n2-onedrive-sharepoint-w5': Object.freeze({
      company: 'Installatiebedrijf Kanaalzone',
      subtitle: 'Herkansing Variant B: Digitale projectmap inrichten voor Installatiebedrijf Kanaalzone met veilige deelrechten en herstel uit Prullenbak.',
      docTag: 'Kanaalzone_VariantB',
    }),
    'n2-teams-w5': Object.freeze({
      company: 'Team Klantservice IJ-Plein',
      subtitle: 'Herkansing Variant B: Samenwerken in de avonddienst van Klantservice IJ-Plein met kanaal, @vermelding, vastgepind bestand en veilig venster delen.',
      docTag: 'IJPlein_VariantB',
      senderName: 'Teamleider Bram',
    }),
    'n2-onenote-forms-planner-w5': Object.freeze({
      company: 'Stadsbibliotheek Westpoort',
      subtitle: 'Herkansing Variant B: Praktijkproef-notitie, kort evaluatieformulier en Planner-taak volledig afhandelen voor Stadsbibliotheek Westpoort.',
      docTag: 'BiebWestpoort_VariantB',
    }),
    'n2-veilig-ai-w5': Object.freeze({
      company: 'Zorgbalie De Kade',
      subtitle: 'Herkansing Variant B: MFA-veiligheid, AVG-anonimisering, phishingmelding en veilige Copilot-prompt uitvoeren voor Zorgbalie De Kade.',
      docTag: 'DeKade_VariantB',
      phishDomain: 'servicedesk-wachtwoord-nu.invalid',
      piiName: 'H. Verhoeven',
      piiBsn: '509182736',
      piiPhone: '06-81920374',
      piiEmail: 'h.verhoeven@thuis-mail.example',
    }),
    'n3-word-w5': Object.freeze({
      company: 'Adviesbureau Noord-Holland',
      subtitle: 'Herkansing Variant B (MO-110): Adviesrapport voor Adviesbureau Noord-Holland met stijlset, sectie-einde, 2 kolommen, voetnoot, revisies en eind-PDF.',
      docTag: 'AdviesNH_VariantB',
    }),
    'n3-excel-w5': Object.freeze({
      company: 'Groothandel Zaan & IJ',
      subtitle: 'Herkansing Variant B (MO-210): Nieuwe kwartaalcijfers van Groothandel Zaan & IJ met 15% provisie ($E$1), ALS, SOM.ALS, VERT.ZOEKEN en grafiek.',
      docTag: 'ZaanIJ_VariantB',
    }),
    'n3-powerpoint-w5': Object.freeze({
      company: 'Directie HavenLogistiek BV',
      subtitle: 'Herkansing Variant B (MO-310): Directiepitch voor HavenLogistiek BV met Diamodel, SmartArt, uitlijnen/groeperen, alt-tekst en PDF-export.',
      docTag: 'HavenLogistiek_VariantB',
    }),
    'n3-outlook-w5': Object.freeze({
      company: 'Administratiekantoor IJ-Delta',
      subtitle: 'Herkansing Variant B (MO-400): Kantoorbeheer voor IJ-Delta met inboxregel, phishingmelding, terugkerend afdelingsoverleg, contactgroep en BCC-mail.',
      docTag: 'IJDelta_VariantB',
      senderDomain: 'ijdelta-admin.nl',
      senderName: 'Youssef Amrani',
      phishDomain: 'factuur-verificatie-spoed.invalid',
    }),
    'n3-onedrive-sharepoint-w5': Object.freeze({
      company: 'Bouwteam Westelijke Eilanden',
      subtitle: 'Herkansing Variant B: SharePoint-teamproject voor Bouwteam Westelijke Eilanden met versieherstel 1.0, sync-conflict en gastrechten intrekken.',
      docTag: 'Eilanden_VariantB',
    }),
    'n3-teams-w5': Object.freeze({
      company: 'Projectbureau Spaarndam',
      subtitle: 'Herkansing Variant B: Klantcase-kanaal, aankondiging met @vermelding, Planner-tab en AVG-veilig klantoverleg leiden voor Projectbureau Spaarndam.',
      docTag: 'Spaarndam_VariantB',
      senderName: 'Projectleider Lotte',
    }),
    'n3-onenote-forms-planner-w5': Object.freeze({
      company: 'Evenementenbureau Noordkade',
      subtitle: 'Herkansing Variant B: Klantproject organiseren voor Noordkade met OneNote-notulen, gevalideerde Forms-intake en gebalanceerd Planner-bord.',
      docTag: 'Noordkade_VariantB',
    }),
    'n3-veilig-ai-w5': Object.freeze({
      company: 'Klantenservice IJ-Mobiliteit',
      subtitle: 'Herkansing Variant B: AVG-anonimisering, phishingmelding, 4-delige Copilot-prompt, hallucinatiecontrole en CC-BY-licentie voor IJ-Mobiliteit.',
      docTag: 'IJMobiliteit_VariantB',
      phishDomain: 'support-inlog-check.invalid',
      piiName: 'R. Koster',
      piiBsn: '618273645',
      piiPhone: '06-94827163',
      piiEmail: 'r.koster@prive-adres.example',
    }),
    'n4-word-w5': Object.freeze({
      company: 'Juridisch Advies Havenkwartier',
      subtitle: 'Herkansing Variant B (MO-111 Expert): Contractpakket Havenkwartier met wildcard-opschoning, APA-bron, formuliervelden (.dotx) en Mail Merge PDF.',
      docTag: 'Havenkwartier_MO111_B',
    }),
    'n4-excel-w5': Object.freeze({
      company: 'Distributiegroep West-Europa',
      subtitle: 'Herkansing Variant B (MO-211 Expert): Managementdashboard met X.ZOEKEN, ALS/EN, gegevensvalidatie, Doelzoeken (doel 290) en Draaitabel-Slicer (Oost).',
      docTag: 'WestEuropa_MO211_B',
    }),
    'n4-powerpoint-w5': Object.freeze({
      company: 'Raad van Bestuur IJ-Groep',
      subtitle: 'Herkansing Variant B (MO-310 Gevorderd): Interactief directiedossier voor IJ-Groep met Diamodel/Hand-outmodel, Zoom, Morph, bewegingspad en WCAG-PDF.',
      docTag: 'IJGroep_MO310_B',
    }),
    'n4-outlook-w5': Object.freeze({
      company: 'Servicedesk Noordzee ICT',
      subtitle: 'Herkansing Variant B (MO-400 Gevorderd): Incidentregie bij Noordzee ICT met CEO-fraude header-audit, routeringsregel, gedeelde agenda en AVG BCC-mailing.',
      docTag: 'NoordzeeICT_MO400_B',
      senderDomain: 'noordzee-ict.nl',
      senderName: 'Anouk de Boer',
      phishDomain: 'ceo-spoedoverboeking-check.invalid',
    }),
    'n4-onedrive-sharepoint-w5': Object.freeze({
      company: 'Compliance Desk IJ-Vallei',
      subtitle: 'Herkansing Variant B: SharePoint-governance en AVG-audit voor IJ-Vallei met classificatie-metadata, versieherstel, gasten intrekken en bewaarbeleid.',
      docTag: 'IJVallei_Gov_B',
    }),
    'n4-teams-w5': Object.freeze({
      company: 'Programma Digitalisering IJ-Vallei',
      subtitle: 'Herkansing Variant B: Directie-privékanaal, governance-rechten, Planner-hub en online conferentie met Breakout rooms & AVG-opname.',
      docTag: 'IJVallei_Teams_B',
      senderName: 'Programmaleider Daan',
    }),
    'n4-onenote-forms-planner-w5': Object.freeze({
      company: 'Ketenregie Metropool West',
      subtitle: 'Herkansing Variant B: End-to-end projectketen voor Metropool West met vertakt Forms-formulier, Planner-evaluatiebucket en OneNote-kennisbank.',
      docTag: 'MetropoolWest_B',
    }),
    'n4-veilig-ai-w5': Object.freeze({
      company: 'Security Operations IJ-Vallei',
      subtitle: 'Herkansing Variant B: Security- & AI-governance audit voor IJ-Vallei met MFA-bombing afweren, AVG-datalek melden bij FG en Copilot-audit.',
      docTag: 'IJVallei_SecAI_B',
      phishDomain: 'directie-mfa-verificatie.invalid',
      piiName: 'S. Hendriks',
      piiBsn: '729384615',
      piiPhone: '06-51293847',
      piiIban: 'NL48RABO0319482756',
      piiEmail: 's.hendriks@prive-post.example',
    }),
  });

  // Explicit, mathematically verified Variant B overrides for all 11 Excel Week-5 missions + key text-specific missions
  const VARIANT_B_MISSION_OVERRIDES = Object.freeze({
    'n1-basis-w5-m1': Object.freeze({
      briefing: 'Herkansing Variant B (Buurthuis IJ-Oever): Tel in cel B5 alle kosten van de afdelingsborrel (B2:B4) automatisch op met =SOM(B2:B4) en maak B5 op als Valuta (€).',
      configPatch: Object.freeze({
        sheetName: 'Afdelingsborrel',
        cells: Object.freeze({
          A1: { raw: 'Boodschap', header: true },
          B1: { raw: 'Kosten', header: true },
          A2: { raw: 'Appelsap' },
          B2: { raw: 28, format: 'currency' },
          A3: { raw: 'Sandwiches' },
          B3: { raw: 32, format: 'currency' },
          A4: { raw: 'Fruitmix' },
          B4: { raw: 24, format: 'currency' },
          A5: { raw: 'Totaal', header: true },
          B5: { raw: '' },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'B5', requiredFunctions: ['SUM'], expectedValue: 84 },
          c2: { type: 'cellFormat', cell: 'B5', format: 'currency' },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'Totaal in B5 berekend met formule =SOM(B2:B4) (uitkomst 84)',
      }),
    }),
    'n1-basis-w5-m2': Object.freeze({
      briefing: 'Herkansing Variant B (Buurthuis IJ-Oever): Bereken in cel B6 de gemiddelde kosten per boodschap (B2:B4) met =GEMIDDELDE(B2:B4) en voeg daarna via Invoegen een Kolomgrafiek toe.',
      configPatch: Object.freeze({
        sheetName: 'Afdelingsborrel',
        cells: Object.freeze({
          A1: { raw: 'Boodschap', header: true },
          B1: { raw: 'Kosten', header: true },
          A2: { raw: 'Appelsap' },
          B2: { raw: 28, format: 'currency' },
          A3: { raw: 'Sandwiches' },
          B3: { raw: 32, format: 'currency' },
          A4: { raw: 'Fruitmix' },
          B4: { raw: 24, format: 'currency' },
          A5: { raw: 'Totaal', header: true },
          B5: { raw: '=SOM(B2:B4)', format: 'currency' },
          A6: { raw: 'Gemiddelde', header: true },
          B6: { raw: '' },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'B6', requiredFunctions: ['AVERAGE'], expectedValue: 28 },
          c2: { type: 'chart', chartType: 'bar' },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'Gemiddelde in B6 berekend met =GEMIDDELDE(B2:B4) (uitkomst 28)',
      }),
    }),
    'n2-excel-w5-m1': Object.freeze({
      briefing: 'Herkansing Variant B (Koffiebar Westpoort Plaza): Bereken in D2 t/m D4 de subtotaalbedragen (Aantal × Prijs) met formules, tel het weektotaal op in D5 met =SOM(D2:D4) en maak D5 op als € Valuta.',
      configPatch: Object.freeze({
        sheetName: 'Weekbudget_Plaza',
        cells: Object.freeze({
          A1: { raw: 'Product', header: true },
          B1: { raw: 'Aantal', header: true },
          C1: { raw: 'Prijs', header: true },
          D1: { raw: 'Totaal', header: true },
          A2: { raw: 'Cappuccino' },
          B2: { raw: 15 },
          C2: { raw: 4 },
          D2: { raw: '' },
          A3: { raw: 'Muntthee' },
          B3: { raw: 25 },
          C3: { raw: 3 },
          D3: { raw: '' },
          A4: { raw: 'Tosti' },
          B4: { raw: 18 },
          C4: { raw: 6 },
          D4: { raw: '' },
          A5: { raw: 'Totaal', header: true },
          D5: { raw: '' },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'D4', requiredRefs: ['B4', 'C4'], alsoRequireFormulaCells: ['D2', 'D3'], expectedValue: 108 },
          c2: { type: 'cellFormula', cell: 'D5', requiredFunctions: ['SUM'], expectedValue: 243 },
          c3: { type: 'cellFormat', cell: 'D5', format: 'currency' },
        }),
      }),
      checklistLabels: Object.freeze({
        c2: 'Totaal in D5 berekend met een SOM-formule (uitkomst 243)',
      }),
    }),
    'n2-excel-w5-m2': Object.freeze({
      briefing: 'Herkansing Variant B (Koffiebar Westpoort Plaza): Bereken in cel B6 de gemiddelde dagomzet over B2:B5 (functie GEMIDDELDE) en bepaal in cel B7 de hoogste dagomzet over hetzelfde bereik (functie MAX).',
      configPatch: Object.freeze({
        sheetName: 'Dagomzet_Plaza',
        cells: Object.freeze({
          A1: { raw: 'Dag', header: true },
          B1: { raw: 'Verkoop', header: true },
          A2: { raw: 'Ma' },
          B2: { raw: 320 },
          A3: { raw: 'Di' },
          B3: { raw: 440 },
          A4: { raw: 'Wo' },
          B4: { raw: 360 },
          A5: { raw: 'Do' },
          B5: { raw: 640 },
          A6: { raw: 'Gemiddelde', header: true },
          B6: { raw: '' },
          A7: { raw: 'Hoogste', header: true },
          B7: { raw: '' },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'B6', requiredFunctions: ['AVERAGE'], expectedValue: 440 },
          c2: { type: 'cellFormula', cell: 'B7', requiredFunctions: ['MAX'], expectedValue: 640 },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'Gemiddelde in B6 (uitkomst 440)',
        c2: 'Maximum in B7 (uitkomst 640)',
      }),
    }),
    'n2-excel-w5-m3': Object.freeze({
      briefing: 'Herkansing Variant B (Koffiebar Westpoort Plaza): Sorteer kolom B van hoog naar laag, voeg een Kolomgrafiek met "Verkoop" in de titel toe en hernoem het werkblad naar "Eindoverzicht".',
      configPatch: Object.freeze({
        sheetName: 'Omzet_Plaza',
        cells: Object.freeze({
          A1: { raw: 'Productgroep', header: true },
          B1: { raw: 'Verkoop', header: true },
          A2: { raw: 'Koffiebar' },
          B2: { raw: 410 },
          A3: { raw: 'Broodjes' },
          B3: { raw: 790 },
          A4: { raw: 'Smoothies' },
          B4: { raw: 520 },
        }),
      }),
    }),
    'n3-excel-w5-m1': Object.freeze({
      briefing: 'Herkansing Variant B (Groothandel Zaan & IJ): In cel E1 staat het vaste provisiepercentage (15%). Bereken in C2 de commissie met een vaste verwijzing naar $E$1 en voer door t/m C4. Beoordeel in D2 t/m D4 met ALS of de omzet in kolom B minstens 1000 is ("Target", anders "Onder").',
      configPatch: Object.freeze({
        sheetName: 'Provisie_ZaanIJ',
        cells: Object.freeze({
          A1: { raw: 'Verkoper', header: true },
          B1: { raw: 'Omzet', header: true },
          C1: { raw: 'Commissie', header: true },
          D1: { raw: 'Status', header: true },
          E1: { raw: 0.15, format: 'percent' },
          A2: { raw: 'Nadia' },
          B2: { raw: 1400 },
          C2: { raw: '' },
          D2: { raw: '' },
          A3: { raw: 'Koen' },
          B3: { raw: 1600 },
          C3: { raw: '' },
          D3: { raw: '' },
          A4: { raw: 'Youssef' },
          B4: { raw: 600 },
          C4: { raw: '' },
          D4: { raw: '' },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'C4', requireAbsoluteRef: true, requiredRefs: ['B4', 'E1'], alsoRequireFormulaCells: ['C2', 'C3'], expectedValue: 90 },
          c2: { type: 'cellFormula', cell: 'D2', requiredFunctions: ['IF'], expectedValue: 'Target' },
          c3: { type: 'cellFormula', cell: 'D4', requiredFunctions: ['IF'], expectedValue: 'Onder' },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'Commissie in C2 t/m C4 met absolute $-verwijzing (C4 = 90)',
      }),
    }),
    'n3-excel-w5-m2': Object.freeze({
      briefing: 'Herkansing Variant B (Groothandel Zaan & IJ): Bereken in cel C6 de totale omzet (C2:C4) van regio "West" (kolom B) met SOM.ALS. Zoek daarnaast in cel E2 de omzet op voor klantcode "K12" uit A2:C4 met VERT.ZOEKEN en exacte overeenkomst.',
      configPatch: Object.freeze({
        sheetName: 'Regio_ZaanIJ',
        cells: Object.freeze({
          A1: { raw: 'Code', header: true },
          B1: { raw: 'Regio', header: true },
          C1: { raw: 'Omzet', header: true },
          D1: { raw: 'Zoek', header: true },
          E1: { raw: 'Resultaat', header: true },
          A2: { raw: 'K11' },
          B2: { raw: 'West' },
          C2: { raw: 1250 },
          D2: { raw: 'K12' },
          E2: { raw: '' },
          A3: { raw: 'K12' },
          B3: { raw: 'Noord' },
          C3: { raw: 1050 },
          A4: { raw: 'K13' },
          B4: { raw: 'West' },
          C4: { raw: 950 },
          A6: { raw: 'Totaal West', header: true },
          C6: { raw: '' },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'C6', requiredFunctions: ['SUMIF'], expectedValue: 2200 },
          c2: { type: 'cellFormula', cell: 'E2', requiredFunctions: ['VLOOKUP'], expectedValue: 1050 },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'Omzet regio West in C6 via SOM.ALS (uitkomst 2200)',
        c2: 'Omzet K12 in E2 via VERT.ZOEKEN (uitkomst 1050)',
      }),
    }),
    'n3-excel-w5-m3': Object.freeze({
      briefing: 'Herkansing Variant B (Groothandel Zaan & IJ): Rond de kwartaalrapportage af door het bereik op te maken als Excel-tabel, Voorwaardelijke opmaak toe te passen en een kolomgrafiek met titel "Kwartaal" en alt-tekst (≥ 10 tekens) toe te voegen.',
      configPatch: Object.freeze({
        sheetName: 'Kwartaal_ZaanIJ',
        cells: Object.freeze({
          A1: { raw: 'Regio', header: true },
          B1: { raw: 'Omzet', header: true },
          A2: { raw: 'West' },
          B2: { raw: 2200 },
          A3: { raw: 'Noord' },
          B3: { raw: 1750 },
          A4: { raw: 'Zuid' },
          B4: { raw: 1350 },
        }),
      }),
    }),
    'n4-excel-w5-m1': Object.freeze({
      briefing: 'Herkansing Variant B (Distributiegroep West-Europa): Zoek in cel D2 met X.ZOEKEN de marge (%) uit B2:B4 op voor productcode "R-02" (in A2:A4). Bouw in cel E2 een geneste ALS- en EN-formule voor product R-02 (rij 3): toon "Promoten" bij marge ≥ 30 ÉN voorraad ≥ 10, anders "Behouden".',
      configPatch: Object.freeze({
        sheetName: 'Assortiment_WestEuropa',
        cells: Object.freeze({
          A1: { raw: 'Product', header: true },
          B1: { raw: 'Marge%', header: true },
          C1: { raw: 'Voorraad', header: true },
          D1: { raw: 'Marge R-02', header: true },
          E1: { raw: 'Advies R-02', header: true },
          A2: { raw: 'R-01' },
          B2: { raw: 24 },
          C2: { raw: 12 },
          D2: { raw: '' },
          E2: { raw: '' },
          A3: { raw: 'R-02' },
          B3: { raw: 42 },
          C3: { raw: 22 },
          A4: { raw: 'R-03' },
          B4: { raw: 16 },
          C4: { raw: 7 },
        }),
        checks: Object.freeze({
          c1: { type: 'cellFormula', cell: 'D2', requiredFunctions: ['XLOOKUP'], expectedValue: 42 },
          c2: { type: 'cellFormula', cell: 'E2', requiredFunctions: ['IF', 'AND'], expectedValue: 'Promoten' },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'X.ZOEKEN in D2 vindt 42',
      }),
    }),
    'n4-excel-w5-m2': Object.freeze({
      briefing: 'Herkansing Variant B (Distributiegroep West-Europa): Beveilig het prognosemodel tegen ongeldige getalinvoer (bereik 1–100) met gegevensvalidatie en reken daarna met Doelzoeken automatisch terug welke online omzet in B2 nodig is om in totaalcel B5 exact de doelomzet van 290 te halen.',
      hint: 'Beide functies staan op tabblad Gegevens: zet Gegevensvalidatie aan en voer Wat-als-analyse ▾ → Doelzoeken uit zodat cel B5 naar 290 rekent via cel B2.',
      configPatch: Object.freeze({
        sheetName: 'Prognose_WestEuropa',
        cells: Object.freeze({
          A1: { raw: 'Kanaal', header: true },
          B1: { raw: 'Omzet', header: true },
          A2: { raw: 'Online' },
          B2: { raw: 70 },
          A3: { raw: 'Winkel' },
          B3: { raw: 120 },
          A4: { raw: 'B2B' },
          B4: { raw: 75 },
          A5: { raw: 'Totaal', header: true },
          B5: { raw: '=SOM(B2:B4)' },
        }),
        checks: Object.freeze({
          c1: { type: 'dataValidation', validationType: 'number' },
          c2: { type: 'goalSeek', targetCell: 'B5', targetValue: 290 },
        }),
      }),
      checklistLabels: Object.freeze({
        c2: 'Doelzoeken geslaagd naar doelwaarde 290 in cel B5',
      }),
    }),
    'n4-excel-w5-m3': Object.freeze({
      briefing: 'Herkansing Variant B (Distributiegroep West-Europa): Vat de regionale winst- en ordercijfers samen in een draaitabel met SOM-aggregatie, filter het overzicht met een Slicer op regio "Oost" en beveilig het werkblad daarna tegen onbedoelde wijzigingen.',
      hint: 'Invoegen → Draaitabel ▾ → Draaitabel — SOM → Slicer "Oost"; daarna Controleren → Blad beveiligen.',
      configPatch: Object.freeze({
        sheetName: 'Regiowinst_WestEuropa',
        cells: Object.freeze({
          A1: { raw: 'Regio', header: true, locked: true },
          B1: { raw: 'Afdeling', header: true, locked: true },
          C1: { raw: 'Winst', header: true, locked: true },
          D1: { raw: 'Orders', header: true, locked: true },
          A2: { raw: 'Oost' },
          B2: { raw: 'Logistiek' },
          C2: { raw: 6200, format: 'currency', locked: true },
          D2: { raw: 36 },
          A3: { raw: 'West' },
          B3: { raw: 'Zakelijk' },
          C3: { raw: 5800, format: 'currency', locked: true },
          D3: { raw: 27 },
          A4: { raw: 'Oost' },
          B4: { raw: 'Service' },
          C4: { raw: 3100, format: 'currency', locked: true },
          D4: { raw: 22 },
          A5: { raw: 'Zuid' },
          B5: { raw: 'Retail' },
          C5: { raw: 4300, format: 'currency', locked: true },
          D5: { raw: 25 },
          A6: { raw: 'West' },
          B6: { raw: 'Logistiek' },
          C6: { raw: 4950, format: 'currency', locked: true },
          D6: { raw: 29 },
          A7: { raw: 'Oost' },
          B7: { raw: 'Zakelijk' },
          C7: { raw: 4400, format: 'currency', locked: true },
          D7: { raw: 24 },
        }),
        checks: Object.freeze({
          c1: { type: 'pivot', agg: 'SUM', slicerValue: 'oost' },
          c2: { type: 'sheetProtected' },
        }),
      }),
      checklistLabels: Object.freeze({
        c1: 'Draaitabel met Slicer op "Oost" geconfigureerd',
      }),
    }),
    'n4-word-w5-m1': Object.freeze({
      configPatch: Object.freeze({
        docTitle: 'Contractpakket_Havenkwartier_VariantB.docx',
        blocks: Object.freeze([
          { id: 'b1', text: 'Dienstverleningsovereenkomst TMP-11 en addendum TMP-12 voor Juridisch Advies Havenkwartier.', style: 'normal', align: 'left' },
          { id: 'b2', text: 'Artikel 1: Leveringsvoorwaarden en AVG-verwerkersafspraken binnen het contractpakket.', style: 'normal', align: 'left' },
          { id: 'b3', text: 'Artikel 2: Bronvermelding en kwaliteitsborging volgens MBO College Westpoort-norm.', style: 'normal', align: 'left' },
        ]),
      }),
    }),
  });

  function hasVariantB(lessonId) {
    const clean = safeString(lessonId).trim().toLowerCase();
    return Boolean(clean && Object.prototype.hasOwnProperty.call(VARIANT_B_LESSONS, clean));
  }

  function getVariantMeta(lessonId, rawVariant) {
    const variant = hasVariantB(lessonId) ? normalizeVariant(rawVariant) : 'A';
    if (variant === 'B') {
      const spec = VARIANT_B_LESSONS[safeString(lessonId).trim().toLowerCase()];
      return {
        variant: 'B',
        label: 'Variant B (Herkansing)',
        badgeText: 'Variant B · Herkansing',
        company: spec ? spec.company : 'MBO College Westpoort',
      };
    }
    return {
      variant: 'A',
      label: 'Variant A (Standaard)',
      badgeText: '',
      company: '',
    };
  }

  function transformGenericMissionForVariantB(mission, spec) {
    const cfg = mission.config;
    if (!cfg || typeof cfg !== 'object') {
      return;
    }
    const company = spec.company || 'MBO College Westpoort';
    const docTag = spec.docTag || 'VariantB';

    // Prepend Variant B case identifier to briefing if not already prefixed
    if (typeof mission.briefing === 'string' && mission.briefing.indexOf('Variant B') === -1) {
      mission.briefing = 'Herkansing Variant B (' + company + '): ' + mission.briefing;
    }

    if (mission.engine === 'word') {
      if (typeof cfg.docTitle === 'string') {
        cfg.docTitle = cfg.docTitle.replace(/\.docx$/i, '') + '_' + docTag + '.docx';
      }
      if (Array.isArray(cfg.blocks) && cfg.blocks.length > 0 && cfg.blocks[0] && typeof cfg.blocks[0].text === 'string') {
        // Keep TMP- placeholders intact if present; append new company label cleanly
        if (cfg.blocks[0].text.indexOf(company) === -1) {
          cfg.blocks[0].text = cfg.blocks[0].text + ' — ' + company;
        }
      }
    } else if (mission.engine === 'powerpoint') {
      if (typeof cfg.deckTitle === 'string') {
        cfg.deckTitle = cfg.deckTitle.replace(/\.pptx$/i, '') + '_' + docTag + '.pptx';
      }
      if (Array.isArray(cfg.slides) && cfg.slides.length > 0 && cfg.slides[0]) {
        // Never accidentally inject check keywords like "bpv" or "stage" into slide 0 title!
        const s0 = cfg.slides[0];
        if (Array.isArray(s0.objects) && s0.objects[0] && typeof s0.objects[0].content === 'string') {
          s0.objects[0].content = s0.objects[0].content + ' (' + company + ' · Variant B)';
        } else if (typeof s0.subtitle === 'string') {
          s0.subtitle = company + ' — Herkansing Variant B';
        }
      }
    } else if (mission.engine === 'outlook') {
      const dom = spec.senderDomain || 'westpoort-variantb.nl';
      const phishDom = spec.phishDomain || 'spoed-controle-variantb.invalid';
      if (Array.isArray(cfg.emails)) {
        for (let i = 0; i < cfg.emails.length; i += 1) {
          const em = cfg.emails[i];
          if (!em || typeof em !== 'object') {
            continue;
          }
          if (em.isPhishing) {
            em.from = 'beveiliging@' + phishDom;
            em.returnPath = 'bounce@' + phishDom;
            em.subject = '[Hertoets-casus] ' + safeString(em.subject);
          } else {
            em.from = 'team-' + (i + 1) + '@' + dom;
            em.returnPath = em.from;
            em.body = safeString(em.body) + '\n\n[Casus Variant B — ' + company + ']';
          }
        }
      }
      if (Array.isArray(cfg.events)) {
        for (let j = 0; j < cfg.events.length; j += 1) {
          if (cfg.events[j] && typeof cfg.events[j].title === 'string') {
            cfg.events[j].title = cfg.events[j].title + ' (' + company + ')';
          }
        }
      }
    } else if (mission.engine === 'onedrive') {
      if (Array.isArray(cfg.folders)) {
        for (let i = 0; i < cfg.folders.length; i += 1) {
          if (cfg.folders[i] && cfg.folders[i].area === 'sharepoint' && typeof cfg.folders[i].name === 'string') {
            cfg.folders[i].name = 'SharePoint — ' + company + ' (Variant B)';
          }
        }
      }
      if (Array.isArray(cfg.files)) {
        for (let f = 0; f < cfg.files.length; f += 1) {
          const fl = cfg.files[f];
          if (fl && typeof fl.name === 'string') {
            // Preserve 'oud' or other excluded tokens so fileRenamed checks remain 0% initially!
            const extMatch = fl.name.match(/(\.[a-z0-9]+)$/i);
            const ext = extMatch ? extMatch[1] : '.docx';
            const stem = extMatch ? fl.name.slice(0, -ext.length) : fl.name;
            fl.name = stem + '_B' + ext;
          }
        }
      }
    } else if (mission.engine === 'teams') {
      cfg.teamName = company + ' (Variant B)';
      if (Array.isArray(cfg.threads) && cfg.threads[0]) {
        if (spec.senderName) {
          cfg.threads[0].author = spec.senderName;
        }
        cfg.threads[0].text = '[' + company + '] ' + safeString(cfg.threads[0].text);
      }
      if (Array.isArray(cfg.files) && cfg.files[0] && typeof cfg.files[0].name === 'string') {
        cfg.files[0].name = cfg.files[0].name.replace(/(\.[a-z0-9]+)$/i, '_VariantB$1');
      }
    } else if (mission.engine === 'productivity') {
      if (cfg.onenote && typeof cfg.onenote === 'object') {
        cfg.onenote.notebookName = 'Notitieblok ' + company + ' (Variant B)';
      }
      if (cfg.forms && typeof cfg.forms === 'object') {
        cfg.forms.title = safeString(cfg.forms.title) + ' — ' + company + ' (Variant B)';
      }
      if (cfg.planner && Array.isArray(cfg.planner.cards)) {
        for (let k = 0; k < cfg.planner.cards.length; k += 1) {
          if (cfg.planner.cards[k] && typeof cfg.planner.cards[k].title === 'string') {
            cfg.planner.cards[k].title = cfg.planner.cards[k].title + ' (' + company + ')';
          }
        }
      }
    } else if (mission.engine === 'security-ai') {
      if (cfg.avg && Array.isArray(cfg.avg.spans)) {
        let piiIdx = 0;
        const freshPii = [
          (spec.piiName || 'M. Bakker') + ' — BSN ' + (spec.piiBsn || '519283746'),
          (spec.piiIban ? 'IBAN ' + spec.piiIban + ' en ' : 'Tel. ') + (spec.piiPhone || '06-77339911'),
          'privé-e-mail: ' + (spec.piiEmail || 'm.bakker@prive-post.example'),
        ];
        for (let s = 0; s < cfg.avg.spans.length; s += 1) {
          const sp = cfg.avg.spans[s];
          if (sp && sp.isPii) {
            sp.text = freshPii[piiIdx % freshPii.length];
            sp.redacted = false;
            piiIdx += 1;
          }
        }
      }
      if (cfg.phishing && typeof cfg.phishing === 'object') {
        cfg.phishing.from = 'alert@' + (spec.phishDomain || 'veiligheid-hertoets.invalid');
        cfg.phishing.subject = '[Variant B] ' + safeString(cfg.phishing.subject);
      }
      if (cfg.copilot && typeof cfg.copilot === 'object') {
        if (typeof cfg.copilot.rawText === 'string') {
          cfg.copilot.rawText = cfg.copilot.rawText + ' (' + company + ' · Variant B)';
        }
        if (typeof cfg.copilot.sourceDoc === 'string') {
          cfg.copilot.sourceDoc = cfg.copilot.sourceDoc + ' — ' + company;
        }
      }
    }
  }

  function applyVariantToLesson(lesson, rawVariant) {
    if (!lesson || typeof lesson !== 'object') {
      return lesson;
    }
    const variant = normalizeVariant(rawVariant);
    const id = safeString(lesson.id).trim().toLowerCase();
    if (variant !== 'B' || !lesson.isExam || !hasVariantB(id)) {
      return lesson;
    }

    const spec = VARIANT_B_LESSONS[id];
    const cloned = cloneDeep(lesson);
    cloned.examVariant = 'B';
    cloned.subtitle = spec.subtitle || cloned.subtitle;

    if (Array.isArray(cloned.missions)) {
      for (let i = 0; i < cloned.missions.length; i += 1) {
        const m = cloned.missions[i];
        if (!m || typeof m !== 'object') {
          continue;
        }
        const ov = Object.prototype.hasOwnProperty.call(VARIANT_B_MISSION_OVERRIDES, m.id)
          ? VARIANT_B_MISSION_OVERRIDES[m.id]
          : null;
        if (ov) {
          if (typeof ov.briefing === 'string') {
            m.briefing = ov.briefing;
          }
          if (typeof ov.hint === 'string') {
            m.hint = ov.hint;
          }
          if (ov.checklistLabels && typeof ov.checklistLabels === 'object' && Array.isArray(m.checklist)) {
            for (let ci = 0; ci < m.checklist.length; ci += 1) {
              const item = m.checklist[ci];
              if (item && Object.prototype.hasOwnProperty.call(ov.checklistLabels, item.id)) {
                item.label = ov.checklistLabels[item.id];
              }
            }
          }
          if (ov.configPatch && typeof ov.configPatch === 'object') {
            m.config = Object.assign({}, m.config || {}, cloneDeep(ov.configPatch));
          }
          if (m.engine !== 'excel') {
            transformGenericMissionForVariantB(m, spec);
          }
        } else {
          transformGenericMissionForVariantB(m, spec);
        }
      }
    }

    return cloned;
  }

  function applyVariantToUrl(rawUrl, rawVariant) {
    const url = safeString(rawUrl).trim();
    const variant = normalizeVariant(rawVariant);
    if (!url || variant === 'A') {
      return url;
    }
    if (/^(?:javascript|data|vbscript):/i.test(url)) {
      return '';
    }
    if (/[?&]variant=/i.test(url)) {
      return url.replace(/([?&]variant=)[^&#]*/i, '$1B');
    }
    const hashIdx = url.indexOf('#');
    const basePart = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
    const hashPart = hashIdx >= 0 ? url.slice(hashIdx) : '';
    const sep = basePart.indexOf('?') >= 0 ? '&' : '?';
    return basePart + sep + 'variant=B' + hashPart;
  }

  const ExamVariants = Object.freeze({
    SUPPORTED_VARIANTS,
    VARIANT_B_LESSONS,
    normalizeVariant,
    parseVariantFromSearch,
    hasVariantB,
    getVariantMeta,
    applyVariantToLesson,
    applyVariantToUrl,
  });

  global.O365 = global.O365 || {};
  global.O365.ExamVariants = ExamVariants;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExamVariants;
  }
})(typeof window !== 'undefined' ? window : globalThis);
