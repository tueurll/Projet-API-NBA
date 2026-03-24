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
        if (enCours) {
            elements.gif.style.display = 'block';
            elements.resultats.innerHTML = ''; // On vide les anciens résultats
        } else {
            elements.gif.style.display = 'none';
        }
    },
    
    afficherJoueurs(liste, actionOuvrirModal) {
        elements.resultats.innerHTML = '';
        
        if (liste.length === 0) {
            elements.resultats.innerHTML = '<p class="info-vide">Aucun basketteur trouvé.</p>';
            return;
        }
        
        // On crée un bloc HTML pour chaque joueur trouvé
        liste.forEach(joueur => {
            const p = document.createElement('p');
            p.className = 'res';
            p.innerHTML = `<strong>${joueur.strPlayer}</strong> <br><small>🏀 ${joueur.strTeam}</small>`;
            
            // Quand on clique sur le joueur, on ouvre sa vignette
            p.addEventListener('click', () => {
                actionOuvrirModal(joueur);
            });
            
            elements.resultats.appendChild(p);
        });
    },
    
    majSuggestions(liste) {
        elements.datalist.innerHTML = '';
        // Remplit la datalist pour l'autocomplétion
        liste.forEach(joueur => {
            const option = document.createElement('option');
            option.value = joueur.strPlayer;
            elements.datalist.appendChild(option);
        });
    },
    
    ouvrirModal(joueur, estDejaDans5Majeur) {
        // On remplit les infos de la vignette (la modale)
        elements.vigNom.textContent = joueur.strPlayer;
        elements.vigEquipe.textContent = joueur.strTeam || "Inconnue";
        
        // On affiche le poste choisi, ou son poste par défaut s'il n'en a pas
        if (joueur.posteChoisi) {
            elements.vigPoste.textContent = joueur.posteChoisi;
        } else if (joueur.strPosition) {
            elements.vigPoste.textContent = joueur.strPosition;
        } else {
            elements.vigPoste.textContent = "Non précisé";
        }
        
        elements.vigNaissance.textContent = joueur.dateBorn || "Inconnue";
        
        // Si pas de photo, on met une image grise
        if (joueur.strThumb) {
            elements.vigPhoto.src = joueur.strThumb;
        } else {
            elements.vigPhoto.src = "https://via.placeholder.com/350x250/1e1e1e/FF5722?text=Pas+de+photo";
        }
        
        // On adapte le bouton de la vignette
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
            // Change l'image selon si c'est un favori
            if (estFav) {
                img.src = 'images/etoile-pleine.svg';
            } else {
                img.src = 'images/etoile-vide.svg';
            }
        }
    },
    
    afficherFavoris(liste, actionOuvrirModal, actionSupprimer, actionChangerPoste) {
        if (!elements.terrainFav) return;
        elements.terrainFav.innerHTML = ''; // On vide le terrain
        
        // Liste des 5 postes du basket
        const postes = [
            { id: 'Meneur', classe: 'pos-pg' },
            { id: 'Arrière', classe: 'pos-sg' },
            { id: 'Ailier', classe: 'pos-sf' },
            { id: 'Ailier-fort', classe: 'pos-pf' },
            { id: 'Pivot', classe: 'pos-c' }
        ];

        // On place chaque poste sur le terrain
        postes.forEach(poste => {
            const div = document.createElement('div');
            div.className = `joueur-terrain ${poste.classe}`;
            
            // Préparation pour le Drag & Drop
            div.addEventListener('dragover', e => e.preventDefault());
            div.addEventListener('drop', e => {
                e.preventDefault();
                const idJoueur = e.dataTransfer.getData('text/plain');
                if (idJoueur) {
                    actionChangerPoste(idJoueur, poste.id);
                }
            });

            // On cherche si un joueur occupe ce poste
            const joueur = liste.find(j => j.posteChoisi === poste.id);
            
            if (joueur) {
                // Si un joueur est là, on l'affiche avec sa photo
                div.draggable = true;
                div.style.cursor = 'grab';
                
                div.addEventListener('dragstart', e => {
                    e.dataTransfer.setData('text/plain', joueur.idPlayer);
                });

                let photo = joueur.strThumb ? joueur.strThumb : 'https://via.placeholder.com/40';
                let prenom = joueur.strPlayer.split(' ')[0]; // On prend juste le prénom pour l'affichage

                div.innerHTML = `
                    <img src="${photo}" class="photo-terrain" draggable="false">
                    <span class="nom-terrain">${prenom}</span>
                    <img src="images/croix.svg" class="croix-terrain" draggable="false">
                `;
                
                // Clic sur la photo = ouvrir la vignette
                div.querySelector('.photo-terrain').addEventListener('click', () => {
                    actionOuvrirModal(joueur);
                });
                
                // Clic sur la croix = supprimer du 5 majeur
                div.querySelector('.croix-terrain').addEventListener('click', (e) => {
                    e.stopPropagation();
                    actionSupprimer(joueur.idPlayer);
                });
            } else {
                // Si le poste est vide, on affiche juste un cercle
                div.innerHTML = `<div class="cercle-vide"></div><span class="slot-vide">${poste.id}</span>`;
            }
            
            elements.terrainFav.appendChild(div);
        });
    }
};