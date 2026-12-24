//routes/livres.js - les 5 routes de l'API livres
//Chaque route = une methode HTTP + une URL + une action
const express = require('express');
//Router: un mini-serveur qui regroupe les routes des livres
const router = express.Router();
//On importe les donnees partages (le tableau des livres)
const db = require('../data/livres');

//GET /livres - lister tous les livres; la reponse contient le tableau complet
router.get('/', (req,res) => {
    res.json(db.livres)
});

//GET /livres/:id - afficher un seul livre
//req: request, res:resultat
//parseInt: de char a int
router.get('/:id', (req,res) => {
    const livre = db.livres.find(l => l.id === parseInt(req.params.id));
    if(!livre){
        return res.status(404).json({ erreur: 'Livre introuvable'});
    }
    res.json(livre);
});

//POST /livres - ajouter un livre
//push: on ajoute le noubveau livre a la fin du tableau
router.post('/', (req, res) => {
    const nouveauLivre = {
        id: db.prochainId++,
        titre: req.body.titre,
        auteur: req.body.auteur,
        disponible: true
    };
    db.livres.push(nouveauLivre);
    //201 (created) : la ressource est cree, on renvoie le livre cree
    res.status(201).json(nouveauLivre)
});

//PUT /livres/:id - remplacer un livre
router.put('/:id', (req, res) => {
    const livre = db.livres.find(l =>l.id === parseInt(req.params.id));
    if(!livre){
        return res.status(404).json({ erreur: 'Livre introuvable'});
    }
    livre.titre = req.body.titre;
    livre.auteur = req.body.auteur;
    livre.disponible = req.body.disponible;
    // 200 (OK) : on renvoie le livre modifie
    res.json(livre)
});

//PATCH /livres /:id - modifier un livre en partei
router.patch(':/id', (req,res) => {
    const livre = db.livres.find(l => l.id === parseInt(req.params.id))
    if (!livre) {
        return res.status(404).json({erreur: 'Livre introuvable'})
    }
    if (req.body.titre !== undefined) { 
        livre.titre = req.body.titre
    }
    if (req.body.auteur !== undefined) {
        livre.auteur = req.body.auteur
    }
    if (req.body.disponible !== undefined) {
        livre.disponible = req.body.disponible
    }
    //200(OK) : on renvoie le livre modifie
    res.json(livre)
});

//DELETE /livres /:id - supprimer un livre
router.delete('/:id', (req,res) => {
    //findIndex: renvoie la position du livre dans le tableau
    const index = db.livres.findIndex(l => l.id === parseInt(req.params.id))
    if (index === -1){
        return res.status(404).json({erreur: 'Livre introuvable'})
    }
    //splice: on retire l'element a la position trouve du tableau
    db.livres.splice(index, 1)
    //204(no content) : supprime
    res.status(204).send()
})

//om partage le router avec server.js
module.exports = router;