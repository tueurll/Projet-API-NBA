const elements = {
    input: document.getElementById('input-recherche'),
    btnSearch: document.getElementById('btn-recherche'),
    btnFav: document.getElementById('btn-favoris'),
    resultats: document.getElementById('bloc-resultats'),
    gif: document.getElementById('bloc-gif-attente'),
    terrainFav: document.getElementById('terrain-basket'),
    modal: document.getElementById('modal-joueur'),
    btnFermerModal: document.getElementById('fermer-modal'),
    btnAddMajeur: document.getElementById('btn-add-5-majeur'),
    vigPhoto: document.getElementById('vig-photo'),
    vigNom: document.getElementById('vig-nom'),
    vigEquipe: document.getElementById('vig-equipe'),
    vigPoste: document.getElementById('vig-poste'),
    vigNaissance: document.getElementById('vig-naissance'),
    datalist: document.getElementById('suggestions-joueurs'),
    selectPoste: document.getElementById('vig-select-poste'),
    containerPoste: document.getElementById('choix-poste-container')
};

export const vue = {
    getElements() { 
        return elements; 
    },
    gererChargement(enCours) {
        elements.gif.style.display = enCours ? 'block' : 'none';
        if (enCours) elements.resultats.innerHTML = '';
    },
    afficherJoueurs(liste, actionOuvrirModal) {
        elements.resultats.innerHTML = '';
        if (liste.length === 0) {
            elements.resultats.innerHTML = '<p class="info-vide">Aucun basketteur trouvé.</p>';
            return;
        }
        liste.forEach(joueur => {
            const p = document.createElement('p');
            p.className = 'res';
            p.innerHTML = `<strong>${joueur.strPlayer}</strong> <br><small>🏀 ${joueur.strTeam}</small>`;
            p.addEventListener('click', () => actionOuvrirModal(joueur));
            elements.resultats.appendChild(p);
        });
    },
    majSuggestions(liste) {
        elements.datalist.innerHTML = '';
        liste.forEach(joueur => {
            const option = document.createElement('option');
            option.value = joueur.strPlayer;
            elements.datalist.appendChild(option);
        });
    },
    ouvrirModal(joueur, estDejaDans5Majeur) {
        elements.vigNom.textContent = joueur.strPlayer;
        elements.vigEquipe.textContent = joueur.strTeam || "Inconnue";
        elements.vigPoste.textContent = joueur.posteChoisi || joueur.strPosition || "Non précisé";
        elements.vigNaissance.textContent = joueur.dateBorn || "Inconnue";
        elements.vigPhoto.src = joueur.strThumb || "https://via.placeholder.com/350x250/1e1e1e/FF5722?text=Pas+de+photo";
        
        if (estDejaDans5Majeur) {
            elements.containerPoste.style.display = 'none';
            elements.btnAddMajeur.textContent = "Déjà dans le 5 Majeur ✔️";
            elements.btnAddMajeur.style.backgroundColor = "green";
        } else {
            elements.containerPoste.style.display = 'block';
            elements.btnAddMajeur.textContent = "Ajouter au 5 Majeur ⭐";
            elements.btnAddMajeur.style.backgroundColor = "var(--main-orange)";
        }
        elements.modal.style.display = 'flex';
    },
    fermerModal() {
        elements.modal.style.display = 'none';
    },
    majEtoile(nom, estFav) {
        const img = elements.btnFav.querySelector('img');
        if (nom === '') {
            elements.btnFav.disabled = true;
            elements.btnFav.classList.remove('btn_clicable');
            img.src = 'images/etoile-vide.svg';
        } else {
            elements.btnFav.disabled = false;
            elements.btnFav.classList.add('btn_clicable');
            img.src = estFav ? 'images/etoile-pleine.svg' : 'images/etoile-vide.svg';
        }
    },
    afficherFavoris(liste, actionOuvrirModal, actionSupprimer, actionChangerPoste) {
        if (!elements.terrainFav) return;
        elements.terrainFav.innerHTML = '';
        
        const postes = [
            { id: 'Meneur', classe: 'pos-pg' },
            { id: 'Arrière', classe: 'pos-sg' },
            { id: 'Ailier', classe: 'pos-sf' },
            { id: 'Ailier-fort', classe: 'pos-pf' },
            { id: 'Pivot', classe: 'pos-c' }
        ];

        postes.forEach(p => {
            const div = document.createElement('div');
            div.className = `joueur-terrain ${p.classe}`;
            
            div.addEventListener('dragover', e => e.preventDefault());
            div.addEventListener('drop', e => {
                e.preventDefault();
                const idJoueur = e.dataTransfer.getData('text/plain');
                if (idJoueur) actionChangerPoste(idJoueur, p.id);
            });

            const joueur = liste.find(j => j.posteChoisi === p.id);
            if (joueur) {
                div.draggable = true;
                div.style.cursor = 'grab';
                div.addEventListener('dragstart', e => {
                    e.dataTransfer.setData('text/plain', joueur.idPlayer);
                });

                div.innerHTML = `
                    <img src="${joueur.strThumb || 'https://via.placeholder.com/40'}" class="photo-terrain" draggable="false">
                    <span class="nom-terrain">${joueur.strPlayer.split(' ')[0]}</span>
                    <img src="images/croix.svg" class="croix-terrain" draggable="false">
                `;
                div.querySelector('.photo-terrain').addEventListener('click', () => actionOuvrirModal(joueur));
                div.querySelector('.croix-terrain').addEventListener('click', (e) => {
                    e.stopPropagation();
                    actionSupprimer(joueur.idPlayer);
                });
            } else {
                div.innerHTML = `<div class="cercle-vide"></div><span class="slot-vide">${p.id}</span>`;
            }
            elements.terrainFav.appendChild(div);
        });
    }
};