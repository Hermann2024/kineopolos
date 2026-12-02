export type NgapAct = {
  code: string;
  label: string;
  coefficient: number;
  unitPrice: number;
};

/** Actes kiné courants (simulation NGAP — hors certification CNDA). */
export const NGAP_ACTS: NgapAct[] = [
  {
    code: "AMS",
    label: "Rééducation d'un membre",
    coefficient: 7.5,
    unitPrice: 2.15,
  },
  {
    code: "AMK",
    label: "Rééducation du rachis",
    coefficient: 7.5,
    unitPrice: 2.15,
  },
  {
    code: "AMC",
    label: "Rééducation abdominale",
    coefficient: 7.5,
    unitPrice: 2.15,
  },
  {
    code: "AMR",
    label: "Rééducation respiratoire",
    coefficient: 8,
    unitPrice: 2.15,
  },
  {
    code: "AMP",
    label: "Rééducation périnéale",
    coefficient: 8.1,
    unitPrice: 2.15,
  },
  {
    code: "AIS",
    label: "Bilan kinésithérapique",
    coefficient: 10,
    unitPrice: 2.15,
  },
];

export function actAmount(act: NgapAct, quantity = 1) {
  return Math.round(act.coefficient * act.unitPrice * quantity * 100) / 100;
}

export function splitAmounts(total: number, amoRate = 0.6, amcRate = 0.3) {
  const amountAmo = Math.round(total * amoRate * 100) / 100;
  const amountAmc = Math.round(total * amcRate * 100) / 100;
  const amountPatient = Math.round((total - amountAmo - amountAmc) * 100) / 100;
  return { amountAmo, amountAmc, amountPatient, totalAmount: total };
}
