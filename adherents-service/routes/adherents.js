//les 5 routes de l'API adherents
//chaque route: methode HTTP + URL + action

//on importe Express et les donnees partages
const express = require('express')
const router = express.Router();
const db = require('../data/adherents')

//Fonction pour garder que la date avec toISOString().slice(0,10)
function aujourdhui() {
    return new Date(),toISOString().slice(0, 10)
};

//Get /adherents - lister tous les adherents
router.get('/', (req,res) => {
    const resultat = db.adherents.filter((a) => {
        if (req.query.abonnement === undefined)
            return true;
        return a.abonnement === req.query.abonnement
    })
    res.json(resultat)
});

//GET /adherents /:id - afficher un seul adherent
router.get('/:id', (req,res) => {
    const adherent = db.adherents.find(a => a.id === parseInt(req.params.id))
    if (!adherent) {
        return res.status(404).json({ erreur: 'Adherent introuvable'})
    }
    response.json(adherent)
});

//POST /adherent - inscrire un adherent
router.post('/', (req,res) => {
    const nouvelAdherent = {
        id: db.prochainId++,
        nom: req.body.nom,
        email: req.body.email,
        // abonnement || mensuel: si aucun abonnement n'est envoye, on donne par defaut mensuel
        abonnement: req.body.abonnement || 'mensuel',
        dateInscription: aujourdhui()
    }
    db.adherents.push(nouvelAdherent)
    res.status(201).json(nouvelAdherent)
});

//PUT /adherents/:id - remplacer un adherent
router.put('/:id', (req,res) => {
    const adherent = db.adherents.find(a => a.id === parseInt(req.paramsms.id))
    if(!adherent){
        return res.status(404).json({ erreur: 'Adherent introuvable'})
    }
    adherent.nom = req.body.nom;
    adherent.email = req.body.email;
    adherent.abonnement = req.body.abonnement;
    adherent.dateInscription = req.body.dateInscription;
    res.json(adherent)
});

//DELETE /adherents/:id - supprimer un adherent
router.delete('/:id', (req,res) => {
    const index = db.adherents.findIndex(a => a.id === parseInt(req.params.id))
    if (index === -1) {
        return res.status(404).json({erreur: 'Adherent introuvable'})
    }
    db.adherents.splice(index, 1)
    res.status(204).send()
})

//on partage le router avec server.js
module.exporta = router