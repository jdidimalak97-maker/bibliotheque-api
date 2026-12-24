//les donnees des services en memoir
const db = {
    emprunts: [
        {id: 1, livreId: 2, adherentId: 1, dateEmprunt:'2026-11-14', dateRetour: '2026-11-28', rendu: false, dateRetourEffectif: null},
        {id: 2, livreId: 1, adherentId: 2, dateEmprunt:'2026-11-20', dateRetour: '2026-12-04', rendu: true, dateRetourEffectif: '2026-12-02'},
    ],
    prochainId: 3
};

module.exports = db;