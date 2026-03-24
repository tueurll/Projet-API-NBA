export const api = {
    async chercherJoueurs(nom) {
        try {
            // On prépare l'URL avec le nom tapé
            const url = `https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=${encodeURIComponent(nom)}`;
            const reponse = await fetch(url);
            const data = await reponse.json();

            // Si l'API ne trouve rien, on renvoie un tableau vide
            if (!data.player) {
                return [];
            }

            // On filtre pour ne garder que les joueurs de basket
            const joueursBasket = data.player.filter(joueur => joueur.strSport === 'Basketball');
            
            // On garde seulement les 10 premiers résultats pour ne pas surcharger la page
            return joueursBasket.slice(0, 10);
        } catch (erreur) {
            console.error("Erreur API :", erreur);
            return [];
        }
    }
};

export const favoris = {
    getListe() {
        const sauvegarde = localStorage.getItem('mon5MajeurObjets');
        if (sauvegarde) {
            return JSON.parse(sauvegarde);
        } else {
            return [];
        }
    },
    
    ajouter(joueur, poste) {
        let liste = this.getListe();
        
        // On vérifie si le joueur n'est pas déjà dans la liste
        let dejaDedans = liste.find(fav => fav.idPlayer === joueur.idPlayer);
        if (!dejaDedans) {
            joueur.posteChoisi = poste; // On lui assigne son poste sur le terrain
            liste.push(joueur);
            localStorage.setItem('mon5MajeurObjets', JSON.stringify(liste));
        }
    },
    
    supprimer(idJoueur) {
        let liste = this.getListe();
        // On garde tous les joueurs SAUF celui qu'on veut supprimer
        liste = liste.filter(fav => fav.idPlayer !== idJoueur);
        localStorage.setItem('mon5MajeurObjets', JSON.stringify(liste));
    },
    
    estFavori(idJoueur) {
        let liste = this.getListe();
        // Vérifie si l'ID est présent dans nos favoris
        return liste.some(fav => fav.idPlayer === idJoueur);
    },
    
    trouverParNom(nom) {
        let liste = this.getListe();
        return liste.find(fav => fav.strPlayer.toLowerCase() === nom.toLowerCase());
    },
    
    postePris(poste) {
        let liste = this.getListe();
        // Vérifie si un joueur occupe déjà ce poste
        return liste.some(fav => fav.posteChoisi === poste);
    },
    
    changerPoste(idJoueur, nouveauPoste) {
        let liste = this.getListe();
        let joueurDeplace = liste.find(j => j.idPlayer === idJoueur);
        let joueurSurLePoste = liste.find(j => j.posteChoisi === nouveauPoste);
        
        if (joueurDeplace) {
            // Si quelqu'un est déjà à la nouvelle place, il prend l'ancienne place (échange)
            if (joueurSurLePoste) {
                joueurSurLePoste.posteChoisi = joueurDeplace.posteChoisi;
            }
            joueurDeplace.posteChoisi = nouveauPoste;
            localStorage.setItem('mon5MajeurObjets', JSON.stringify(liste));
        }
    }
};