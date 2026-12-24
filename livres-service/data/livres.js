//data/livres.js - les donnees de l'API 
//Pas de base de donnees : les livres sont dans un tableau
//Ils repartent a zero a chaque redemarrage du serveur

//db: un objet qui contient tout
//livres: tableau des livres
//prochainId: le prochain Id a donner
const db = {
    livres: [
        {id:1, titre: 'Le petit prince', auteur: 'Antoine de Saint', disponible: true},
        {id:2, titre: "L'etranger", auteur: 'Albert Camus', disponible: false},
        {id:3, titre: '1984', auteur: 'Orwell', disponible: true}
    ],
    prochainId:4
};

//module.exports : on partage cet objet avec les autres fichiers
module.exports = db;
 