export const api = {
    async chercherJoueurs(nom) {
        try {
            const reponse = await fetch(`https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=${encodeURIComponent(nom)}`);
            const data = await reponse.json();
            if (!data.player) return [];
            return data.player.filter(j => j.strSport === 'Basketball').slice(0, 10);
        } catch {
            return [];
        }
    }
};

export const favoris = {
    getListe() {
        return JSON.parse(localStorage.getItem('mon5MajeurObjets')) || [];
    },
    ajouter(joueur, poste) {
        const liste = this.getListe();
        if (!liste.find(fav => fav.idPlayer === joueur.idPlayer)) {
            joueur.posteChoisi = poste;
            liste.push(joueur);
            localStorage.setItem('mon5MajeurObjets', JSON.stringify(liste));
        }
    },
    supprimer(idJoueur) {
        let liste = this.getListe();
        liste = liste.filter(fav => fav.idPlayer !== idJoueur);
        localStorage.setItem('mon5MajeurObjets', JSON.stringify(liste));
    },
    estFavori(idJoueur) {
        return this.getListe().some(fav => fav.idPlayer === idJoueur);
    },
    trouverParNom(nom) {
        return this.getListe().find(fav => fav.strPlayer.toLowerCase() === nom.toLowerCase());
    },
    postePris(poste) {
        return this.getListe().some(fav => fav.posteChoisi === poste);
    },
    changerPoste(idJoueur, nouveauPoste) {
        let liste = this.getListe();
        let joueur1 = liste.find(j => j.idPlayer === idJoueur);
        let joueur2 = liste.find(j => j.posteChoisi === nouveauPoste);
        if (joueur1) {
            if (joueur2) joueur2.posteChoisi = joueur1.posteChoisi;
            joueur1.posteChoisi = nouveauPoste;
            localStorage.setItem('mon5MajeurObjets', JSON.stringify(liste));
        }
    }
};