//data/adherents.js - les donnees du service
//adherents: le tableau des adherents
//db: un seul objet qui contient tout

const db = {
    adherents: [
        {id:1, nom: 'Salma BENNANI', email: 'salma@example.com', abonnement:'annuel', dateInscription: '2026-11-14'},
        {id:2, nom:'Youssef EL FASSI', email: 'youssef@example.com', abonnement:'mensuel', dateInscription:'2026-11-20'}
    ],
    prochainId: 3
}
//module.exports: on partage cet objet avec les autres fichiers
//routes/adherents.js le recupere avec require('../data/adherents')
module.exports = db