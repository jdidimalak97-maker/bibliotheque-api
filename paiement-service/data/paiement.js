// data/paiement.js — les données du service, en mémoire.

const db = {
    amendes: [],
    paiements: [],
    prochainAmendeId: 1,
    prochainPaiementId: 1
};

module.exports = db