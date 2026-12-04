/* ================================================================== */
/*  i18n.js — Traduction automatique de l'interface Guido              */
/*  Français (langue source) + Anglais / Polonais / Roumain / Espagnol */
/*                                                                     */
/*  Principe : un dictionnaire français -> langues, appliqué à         */
/*  l'affichage (texte + placeholder/aria-label/title). On ne réécrit  */
/*  pas le code : seul le texte RENDU est remplacé. Un texte absent du */
/*  dictionnaire reste simplement en français (aucun risque de casse). */
/* ================================================================== */

export const LANGS = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'pl', label: 'Polski', flag: '🇵🇱' },
  { code: 'ro', label: 'Română', flag: '🇷🇴' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
];

const ORDER = ['en', 'pl', 'ro', 'es']; // ordre des colonnes dans le dictionnaire

export function getLang() {
  try { return localStorage.getItem('guido_lang') || 'fr'; } catch { return 'fr'; }
}
export function setLang(l) {
  try { localStorage.setItem('guido_lang', l); } catch {}
}

/* -- Dictionnaire : "Français": [ Anglais, Polonais, Roumain, Espagnol ] -- */
const DICT = {
  // Connexion / inscription / mot de passe
  "Connexion": ["Login", "Logowanie", "Conectare", "Iniciar sesión"],
  "Dépannage poids lourd": ["Heavy truck breakdown service", "Pomoc drogowa dla ciężarówek", "Depanare camioane", "Asistencia para camiones"],
  "Adresse e-mail": ["Email address", "Adres e-mail", "Adresă e-mail", "Correo electrónico"],
  "E-mail": ["Email", "E-mail", "E-mail", "Correo"],
  "Mot de passe": ["Password", "Hasło", "Parolă", "Contraseña"],
  "Mot de passe oublié ?": ["Forgot password?", "Nie pamiętasz hasła?", "Ai uitat parola?", "¿Olvidaste tu contraseña?"],
  "Mot de passe oublié": ["Forgot password", "Nie pamiętam hasła", "Parolă uitată", "Contraseña olvidada"],
  "Se connecter": ["Sign in", "Zaloguj się", "Conectează-te", "Conectarse"],
  "Pas encore client ?": ["Not a customer yet?", "Nie masz jeszcze konta?", "Încă nu ești client?", "¿Aún no eres cliente?"],
  "Créer un compte": ["Create an account", "Utwórz konto", "Creează un cont", "Crear una cuenta"],
  "Créer un compte client": ["Create a customer account", "Utwórz konto klienta", "Creează un cont client", "Crear una cuenta de cliente"],
  "← J'ai déjà un compte": ["← I already have an account", "← Mam już konto", "← Am deja un cont", "← Ya tengo una cuenta"],
  "← Retour à la connexion": ["← Back to login", "← Powrót do logowania", "← Înapoi la conectare", "← Volver a iniciar sesión"],
  "Retour à la connexion": ["Back to login", "Powrót do logowania", "Înapoi la conectare", "Volver a iniciar sesión"],
  "Indiquez l'adresse e-mail de votre compte. Nous vous enverrons un lien pour réinitialiser votre mot de passe.": ["Enter your account email address. We'll send you a link to reset your password.", "Podaj adres e-mail swojego konta. Wyślemy Ci link do zresetowania hasła.", "Introdu adresa de e-mail a contului tău. Îți vom trimite un link pentru resetarea parolei.", "Introduce el correo de tu cuenta. Te enviaremos un enlace para restablecer tu contraseña."],
  "Envoyer le lien": ["Send the link", "Wyślij link", "Trimite linkul", "Enviar el enlace"],
  "E-mail envoyé": ["Email sent", "E-mail wysłany", "E-mail trimis", "Correo enviado"],
  "Si un compte existe pour": ["If an account exists for", "Jeśli istnieje konto dla", "Dacă există un cont pentru", "Si existe una cuenta para"],
  ", vous recevrez un lien pour choisir un nouveau mot de passe. Pensez à vérifier vos courriers indésirables.": [", you'll receive a link to choose a new password. Remember to check your spam folder.", ", otrzymasz link do wyboru nowego hasła. Sprawdź też folder spam.", ", vei primi un link pentru a alege o parolă nouă. Verifică și folderul spam.", ", recibirás un enlace para elegir una nueva contraseña. Revisa también tu carpeta de spam."],
  "Nouveau mot de passe": ["New password", "Nowe hasło", "Parolă nouă", "Nueva contraseña"],
  "Choisissez votre nouveau mot de passe": ["Choose your new password", "Wybierz nowe hasło", "Alege noua parolă", "Elige tu nueva contraseña"],
  "Saisissez votre nouveau mot de passe pour votre compte Guido.": ["Enter a new password for your Guido account.", "Wprowadź nowe hasło do konta Guido.", "Introdu o parolă nouă pentru contul tău Guido.", "Introduce una nueva contraseña para tu cuenta Guido."],
  "Confirmer": ["Confirm", "Potwierdź", "Confirmă", "Confirmar"],
  "Confirmer le mot de passe": ["Confirm password", "Potwierdź hasło", "Confirmă parola", "Confirmar contraseña"],
  "Enregistrer le mot de passe": ["Save password", "Zapisz hasło", "Salvează parola", "Guardar contraseña"],
  "Mot de passe modifié": ["Password changed", "Hasło zmienione", "Parolă modificată", "Contraseña modificada"],
  "Mot de passe mis à jour": ["Password updated", "Hasło zaktualizowane", "Parolă actualizată", "Contraseña actualizada"],
  "Votre mot de passe a bien été mis à jour. Vous êtes connecté.": ["Your password has been updated. You are now logged in.", "Twoje hasło zostało zaktualizowane. Jesteś zalogowany.", "Parola ta a fost actualizată. Ești conectat.", "Tu contraseña se ha actualizado. Has iniciado sesión."],
  "Accéder à Guido": ["Go to Guido", "Przejdź do Guido", "Accesează Guido", "Acceder a Guido"],
  "Les deux mots de passe ne correspondent pas.": ["The two passwords do not match.", "Hasła nie są takie same.", "Cele două parole nu corespund.", "Las dos contraseñas no coinciden."],
  "Au moins 6 caractères": ["At least 6 characters", "Co najmniej 6 znaków", "Cel puțin 6 caractere", "Al menos 6 caracteres"],
  "Au moins 8 caractères": ["At least 8 characters", "Co najmniej 8 znaków", "Cel puțin 8 caractere", "Al menos 8 caracteres"],
  "Retapez le mot de passe": ["Retype the password", "Wpisz hasło ponownie", "Reintrodu parola", "Vuelve a escribir la contraseña"],
  "Choisissez votre mot de passe pour accéder à Guido.": ["Choose your password to access Guido.", "Wybierz hasło, aby uzyskać dostęp do Guido.", "Alege parola pentru a accesa Guido.", "Elige tu contraseña para acceder a Guido."],
  "Activez votre compte Guido": ["Activate your Guido account", "Aktywuj konto Guido", "Activează contul Guido", "Activa tu cuenta Guido"],
  "Bienvenue": ["Welcome", "Witaj", "Bun venit", "Bienvenido"],
  "Ce lien d'invitation n'est plus valide ou a expiré. Demandez un nouveau lien à Guido.": ["This invitation link is no longer valid or has expired. Ask Guido for a new link.", "Ten link z zaproszeniem jest nieważny lub wygasł. Poproś Guido o nowy link.", "Acest link de invitație nu mai este valid sau a expirat. Cere un link nou de la Guido.", "Este enlace de invitación ya no es válido o ha caducado. Pide un nuevo enlace a Guido."],

  // Compte / inscription
  "Prénom": ["First name", "Imię", "Prenume", "Nombre"],
  "Nom": ["Last name", "Nazwisko", "Nume", "Apellido"],
  "Nom du contact": ["Contact name", "Imię i nazwisko kontaktu", "Nume persoană de contact", "Nombre del contacto"],
  "Société": ["Company", "Firma", "Companie", "Empresa"],
  "Téléphone": ["Phone", "Telefon", "Telefon", "Teléfono"],
  "Téléphone (optionnel)": ["Phone (optional)", "Telefon (opcjonalnie)", "Telefon (opțional)", "Teléfono (opcional)"],
  "Téléphone du chauffeur": ["Driver's phone", "Telefon kierowcy", "Telefon șofer", "Teléfono del conductor"],
  "SIRET": ["Company ID", "NIP / numer firmy", "Cod fiscal", "NIF / CIF"],
  "Adresse postale": ["Postal address", "Adres pocztowy", "Adresă poștală", "Dirección postal"],
  "Adresse du siège": ["Head office address", "Adres siedziby", "Adresa sediului", "Dirección de la sede"],
  "E-mail (sert d'identifiant de connexion)": ["Email (used as your login)", "E-mail (służy jako login)", "E-mail (folosit la conectare)", "Correo (sirve de identificador)"],
  "E-mail de contact": ["Contact email", "E-mail kontaktowy", "E-mail de contact", "Correo de contacto"],
  "Demande envoyée": ["Request sent", "Prośba wysłana", "Cerere trimisă", "Solicitud enviada"],
  "Votre compte a bien été créé. Il sera actif dès que Guido aura validé votre inscription. Vous pourrez alors vous connecter.": ["Your account has been created. It will be active once Guido has approved your registration. You will then be able to log in.", "Twoje konto zostało utworzone. Będzie aktywne, gdy Guido zatwierdzi rejestrację. Wtedy będzie można się zalogować.", "Contul tău a fost creat. Va fi activ după ce Guido îți validează înscrierea. Apoi te vei putea conecta.", "Tu cuenta ha sido creada. Estará activa en cuanto Guido valide tu registro. Entonces podrás iniciar sesión."],
  "Votre inscription a bien été reçue. Vous pourrez accéder à Guido dès qu'elle aura été validée.": ["Your registration has been received. You'll be able to access Guido once it has been approved.", "Twoja rejestracja została przyjęta. Dostęp do Guido uzyskasz po jej zatwierdzeniu.", "Înscrierea ta a fost primită. Vei putea accesa Guido după validare.", "Tu registro se ha recibido. Podrás acceder a Guido una vez validado."],
  "Compte en attente de validation": ["Account pending approval", "Konto oczekuje na zatwierdzenie", "Cont în așteptarea validării", "Cuenta pendiente de validación"],
  "· en attente de validation": ["· pending approval", "· oczekuje na zatwierdzenie", "· în așteptarea validării", "· pendiente de validación"],
  "Votre compte est suspendu. Contactez Guido.": ["Your account is suspended. Contact Guido.", "Twoje konto jest zawieszone. Skontaktuj się z Guido.", "Contul tău este suspendat. Contactează Guido.", "Tu cuenta está suspendida. Contacta con Guido."],

  // Navigation / onglets
  "Accueil": ["Home", "Start", "Acasă", "Inicio"],
  "Tableau de bord": ["Dashboard", "Panel", "Tablou de bord", "Panel"],
  "Missions": ["Jobs", "Zlecenia", "Misiuni", "Servicios"],
  "Planning": ["Schedule", "Harmonogram", "Program", "Agenda"],
  "Clients": ["Customers", "Klienci", "Clienți", "Clientes"],
  "Comptes": ["Accounts", "Konta", "Conturi", "Cuentas"],
  "Stock": ["Stock", "Magazyn", "Stoc", "Stock"],
  "Factures": ["Invoices", "Faktury", "Facturi", "Facturas"],
  "Mes factures": ["My invoices", "Moje faktury", "Facturile mele", "Mis facturas"],
  "Contact": ["Contact", "Kontakt", "Contact", "Contacto"],
  "Mon compte": ["My account", "Moje konto", "Contul meu", "Mi cuenta"],
  "Mon parc": ["My fleet", "Moja flota", "Parcul meu", "Mi flota"],
  "Mes interventions": ["My interventions", "Moje interwencje", "Intervențiile mele", "Mis intervenciones"],
  "Suivi de parc": ["Fleet tracking", "Śledzenie floty", "Monitorizare parc", "Seguimiento de flota"],
  "Console admin": ["Admin console", "Konsola administratora", "Consolă admin", "Consola de administración"],
  "Admin": ["Admin", "Administrator", "Admin", "Admin"],
  "Prestataire": ["Provider", "Usługodawca", "Prestator", "Proveedor"],
  "Prestataires": ["Providers", "Usługodawcy", "Prestatori", "Proveedores"],
  "Client": ["Customer", "Klient", "Client", "Cliente"],

  // Actions génériques
  "Ajouter": ["Add", "Dodaj", "Adaugă", "Añadir"],
  "Ajouter un véhicule": ["Add a vehicle", "Dodaj pojazd", "Adaugă un vehicul", "Añadir un vehículo"],
  "Ajouter un champ": ["Add a field", "Dodaj pole", "Adaugă un câmp", "Añadir un campo"],
  "Ajouter ce champ": ["Add this field", "Dodaj to pole", "Adaugă acest câmp", "Añadir este campo"],
  "Modifier": ["Edit", "Edytuj", "Modifică", "Editar"],
  "Modifier la disposition": ["Edit the layout", "Edytuj układ", "Modifică dispunerea", "Editar la disposición"],
  "Supprimer": ["Delete", "Usuń", "Șterge", "Eliminar"],
  "Retirer": ["Remove", "Usuń", "Elimină", "Quitar"],
  "Retirer le dernier": ["Remove the last one", "Usuń ostatni", "Elimină ultimul", "Quitar el último"],
  "Annuler": ["Cancel", "Anuluj", "Anulează", "Cancelar"],
  "Fermer": ["Close", "Zamknij", "Închide", "Cerrar"],
  "Enregistrer": ["Save", "Zapisz", "Salvează", "Guardar"],
  "Valider": ["Confirm", "Zatwierdź", "Validează", "Validar"],
  "Copier": ["Copy", "Kopiuj", "Copiază", "Copiar"],
  "Exporter": ["Export", "Eksportuj", "Exportă", "Exportar"],
  "Afficher": ["Show", "Pokaż", "Afișează", "Mostrar"],
  "Voir": ["View", "Zobacz", "Vezi", "Ver"],
  "Ouvrir": ["Open", "Otwórz", "Deschide", "Abrir"],
  "Quitter": ["Exit", "Wyjdź", "Ieși", "Salir"],
  "Rafraîchir": ["Refresh", "Odśwież", "Reîmprospătează", "Actualizar"],
  "Effacer": ["Clear", "Wyczyść", "Șterge", "Borrar"],
  "Effacer les dates": ["Clear dates", "Wyczyść daty", "Șterge datele", "Borrar fechas"],
  "Réinitialiser": ["Reset", "Zresetuj", "Resetează", "Restablecer"],
  "Filtrer par client": ["Filter by customer", "Filtruj wg klienta", "Filtrează după client", "Filtrar por cliente"],
  "Rechercher…": ["Search…", "Szukaj…", "Caută…", "Buscar…"],
  "Rechercher une immatriculation…": ["Search a plate number…", "Szukaj numeru rejestracyjnego…", "Caută un număr de înmatriculare…", "Buscar una matrícula…"],
  "Rechercher une dimension, une marque…": ["Search a size, a brand…", "Szukaj rozmiaru, marki…", "Caută o dimensiune, o marcă…", "Buscar una medida, una marca…"],
  "Choisir…": ["Choose…", "Wybierz…", "Alege…", "Elegir…"],
  "Choisir un client…": ["Choose a customer…", "Wybierz klienta…", "Alege un client…", "Elegir un cliente…"],
  "Choisir un prestataire…": ["Choose a provider…", "Wybierz usługodawcę…", "Alege un prestator…", "Elegir un proveedor…"],
  "Choisir une dimension…": ["Choose a size…", "Wybierz rozmiar…", "Alege o dimensiune…", "Elegir una medida…"],
  "Déconnexion": ["Log out", "Wyloguj", "Deconectare", "Cerrar sesión"],
  "Se déconnecter": ["Log out", "Wyloguj się", "Deconectează-te", "Cerrar sesión"],

  // États / statuts
  "Neuf": ["New", "Nowy", "Nou", "Nuevo"],
  "Bon": ["Good", "Dobry", "Bun", "Bueno"],
  "À surveiller": ["To watch", "Do obserwacji", "De supravegheat", "A vigilar"],
  "À changer": ["To replace", "Do wymiany", "De schimbat", "A cambiar"],
  "À vérifier": ["To check", "Do sprawdzenia", "De verificat", "A revisar"],
  "À recommander": ["To reorder", "Do zamówienia", "De recomandat", "A pedir"],
  "À assigner": ["To assign", "Do przypisania", "De atribuit", "A asignar"],
  "À appuyer une fois les pneus physiquement déplacés entre les véhicules.": ["Press once the tyres have physically been moved between vehicles.", "Naciśnij, gdy opony zostaną fizycznie przełożone między pojazdami.", "Apasă după ce anvelopele au fost mutate fizic între vehicule.", "Pulsa una vez que los neumáticos se hayan movido físicamente entre vehículos."],
  "À appuyer une fois les pneus physiquement permutés sur le véhicule.": ["Press once the tyres have physically been swapped on the vehicle.", "Naciśnij, gdy opony zostaną fizycznie zamienione na pojeździe.", "Apasă după ce anvelopele au fost permutate fizic pe vehicul.", "Pulsa una vez que los neumáticos se hayan permutado físicamente en el vehículo."],
  "Conforme": ["Compliant", "Zgodny", "Conform", "Conforme"],
  "Actif": ["Active", "Aktywny", "Activ", "Activo"],
  "Activer": ["Activate", "Aktywuj", "Activează", "Activar"],
  "Suspendre": ["Suspend", "Zawieś", "Suspendă", "Suspender"],
  "Suspendu": ["Suspended", "Zawieszony", "Suspendat", "Suspendido"],
  "Bloquer": ["Block", "Zablokuj", "Blochează", "Bloquear"],
  "Bloquer une période": ["Block a period", "Zablokuj okres", "Blochează o perioadă", "Bloquear un período"],
  "En cours": ["In progress", "W toku", "În curs", "En curso"],
  "Terminé": ["Completed", "Zakończone", "Finalizat", "Finalizado"],
  "Terminée": ["Completed", "Zakończona", "Finalizată", "Finalizada"],
  "Terminées": ["Completed", "Zakończone", "Finalizate", "Finalizadas"],
  "Marquer terminée": ["Mark as completed", "Oznacz jako zakończone", "Marchează ca finalizat", "Marcar como finalizada"],
  "Assignée": ["Assigned", "Przypisane", "Atribuită", "Asignada"],
  "Assignée à": ["Assigned to", "Przypisane do", "Atribuită lui", "Asignada a"],
  "Prise en charge": ["Taken on", "Przyjęte", "Preluat", "Asumido"],
  "Nouveau": ["New", "Nowy", "Nou", "Nuevo"],
  "Nouveau compte": ["New account", "Nowe konto", "Cont nou", "Nueva cuenta"],
  "Confirmé": ["Confirmed", "Potwierdzone", "Confirmat", "Confirmado"],
  "Demandé": ["Requested", "Zażądano", "Solicitat", "Solicitado"],
  "Refusé": ["Refused", "Odrzucone", "Refuzat", "Rechazado"],
  "Refuser": ["Refuse", "Odrzuć", "Refuză", "Rechazar"],
  "Déclinée": ["Declined", "Odrzucona", "Refuzată", "Rechazada"],
  "Déclinées": ["Declined", "Odrzucone", "Refuzate", "Rechazadas"],
  "Invité": ["Invited", "Zaproszony", "Invitat", "Invitado"],
  "Invités": ["Invited", "Zaproszeni", "Invitați", "Invitados"],

  // Pneus / parc
  "Marque": ["Brand", "Marka", "Marcă", "Marca"],
  "Dimension": ["Size", "Rozmiar", "Dimensiune", "Medida"],
  "Dimension du pneu": ["Tyre size", "Rozmiar opony", "Dimensiunea anvelopei", "Medida del neumático"],
  "Gomme": ["Tread", "Bieżnik", "Uzură (mm)", "Goma"],
  "Profondeur": ["Tread depth", "Głębokość bieżnika", "Adâncime", "Profundidad"],
  "Profondeur avant": ["Depth before", "Głębokość przed", "Adâncime înainte", "Profundidad antes"],
  "Profondeur après": ["Depth after", "Głębokość po", "Adâncime după", "Profundidad después"],
  "Position": ["Position", "Pozycja", "Poziție", "Posición"],
  "Position du pneu": ["Tyre position", "Pozycja opony", "Poziția anvelopei", "Posición del neumático"],
  "Position retenue :": ["Selected position:", "Wybrana pozycja:", "Poziție selectată:", "Posición elegida:"],
  "Côté": ["Side", "Strona", "Parte", "Lado"],
  "État": ["Condition", "Stan", "Stare", "Estado"],
  "Type": ["Type", "Typ", "Tip", "Tipo"],
  "Type de pneu": ["Tyre type", "Typ opony", "Tip anvelopă", "Tipo de neumático"],
  "Type de compte": ["Account type", "Typ konta", "Tip de cont", "Tipo de cuenta"],
  "Type(s)": ["Type(s)", "Typ(y)", "Tip(uri)", "Tipo(s)"],
  "Type(s) d'intervention": ["Intervention type(s)", "Typ(y) interwencji", "Tip(uri) de intervenție", "Tipo(s) de intervención"],
  "Nature": ["Nature", "Rodzaj", "Natură", "Naturaleza"],
  "Réchapé": ["Retreaded", "Bieżnikowana", "Reșapată", "Recauchutado"],
  "Non réchapé": ["Not retreaded", "Niebieżnikowana", "Nereșapată", "No recauchutado"],
  "Occasion": ["Used", "Używana", "Second-hand", "De ocasión"],
  "Immatriculation": ["Plate number", "Numer rejestracyjny", "Număr de înmatriculare", "Matrícula"],
  "Véhicule": ["Vehicle", "Pojazd", "Vehicul", "Vehículo"],
  "Km": ["Mileage", "Przebieg", "Km", "Km"],
  "N° d'essieu": ["Axle no.", "Nr osi", "Nr. axă", "N.º de eje"],
  "Essieu simple": ["Single axle", "Oś pojedyncza", "Axă simplă", "Eje simple"],
  "Essieu jumelé": ["Twin axle", "Oś bliźniacza", "Axă dublă", "Eje gemelo"],
  "Roue (essieu jumelé)": ["Wheel (twin axle)", "Koło (oś bliźniacza)", "Roată (axă dublă)", "Rueda (eje gemelo)"],
  "S'applique à tous les pneus de cet essieu": ["Applies to all tyres on this axle", "Dotyczy wszystkich opon tej osi", "Se aplică tuturor anvelopelor de pe această axă", "Se aplica a todos los neumáticos de este eje"],
  "AVANT": ["FRONT", "PRZÓD", "FAȚĂ", "DELANTE"],
  "ARRIÈRE": ["REAR", "TYŁ", "SPATE", "DETRÁS"],
  "Inspecter": ["Inspect", "Sprawdź", "Inspectează", "Inspeccionar"],
  "Optimiser": ["Optimise", "Optymalizuj", "Optimizează", "Optimizar"],
  "Optimiser les positions": ["Optimise positions", "Optymalizuj pozycje", "Optimizează pozițiile", "Optimizar posiciones"],
  "Optimiser le parc (permutations)": ["Optimise the fleet (swaps)", "Optymalizuj flotę (zamiany)", "Optimizează parcul (permutări)", "Optimizar la flota (permutas)"],
  "Optimisation du parc": ["Fleet optimisation", "Optymalizacja floty", "Optimizarea parcului", "Optimización de la flota"],
  "Rien à optimiser": ["Nothing to optimise", "Nie ma czego optymalizować", "Nimic de optimizat", "Nada que optimizar"],
  "Aucune permutation n'améliore la situation": ["No swap improves the situation", "Żadna zamiana nie poprawia sytuacji", "Nicio permutare nu îmbunătățește situația", "Ninguna permuta mejora la situación"],
  "Aucun échange n'améliore le parc": ["No swap improves the fleet", "Żadna wymiana nie poprawia floty", "Niciun schimb nu îmbunătățește parcul", "Ningún intercambio mejora la flota"],
  "Tout le parc est conforme": ["The whole fleet is compliant", "Cała flota jest zgodna", "Tot parcul este conform", "Toda la flota es conforme"],
  "Les pneus actuels ne permettent pas de respecter la règle (même marque + écart ≤ 5 mm) rien qu'en les déplaçant.": ["The current tyres can't meet the rule (same brand + gap ≤ 5 mm) just by moving them.", "Obecne opony nie pozwalają spełnić reguły (ta sama marka + różnica ≤ 5 mm) tylko przez ich przełożenie.", "Anvelopele actuale nu permit respectarea regulii (aceeași marcă + diferență ≤ 5 mm) doar prin mutare.", "Los neumáticos actuales no permiten cumplir la regla (misma marca + diferencia ≤ 5 mm) solo moviéndolos."],
  "Chaque essieu respecte déjà la règle (même marque, écart ≤ 5 mm).": ["Each axle already meets the rule (same brand, gap ≤ 5 mm).", "Każda oś już spełnia regułę (ta sama marka, różnica ≤ 5 mm).", "Fiecare axă respectă deja regula (aceeași marcă, diferență ≤ 5 mm).", "Cada eje ya cumple la regla (misma marca, diferencia ≤ 5 mm)."],
  "Chaque essieu est déjà conforme : une seule marque et un écart de gomme ≤ 5 mm.": ["Each axle is already compliant: a single brand and a tread gap ≤ 5 mm.", "Każda oś jest już zgodna: jedna marka i różnica bieżnika ≤ 5 mm.", "Fiecare axă este deja conformă: o singură marcă și o diferență de uzură ≤ 5 mm.", "Cada eje ya es conforme: una sola marca y una diferencia de goma ≤ 5 mm."],
  "Échanges de pneus entre véhicules · même dimension · une marque par essieu": ["Tyre swaps between vehicles · same size · one brand per axle", "Zamiany opon między pojazdami · ten sam rozmiar · jedna marka na oś", "Schimburi de anvelope între vehicule · aceeași dimensiune · o marcă pe axă", "Intercambios de neumáticos entre vehículos · misma medida · una marca por eje"],
  "Retour au parc": ["Back to fleet", "Powrót do floty", "Înapoi la parc", "Volver a la flota"],
  "Bilan état des pneus": ["Tyre condition report", "Raport stanu opon", "Bilanț stare anvelope", "Informe del estado de los neumáticos"],
  "Historique de ce pneu": ["This tyre's history", "Historia tej opony", "Istoricul acestei anvelope", "Historial de este neumático"],
  "Historique des interventions": ["Intervention history", "Historia interwencji", "Istoricul intervențiilor", "Historial de intervenciones"],
  "Pneu posé": ["Tyre fitted", "Założona opona", "Anvelopă montată", "Neumático montado"],
  "Pneus à recommander": ["Tyres to reorder", "Opony do zamówienia", "Anvelope de recomandat", "Neumáticos a pedir"],
  "Pneus autorisés": ["Allowed tyres", "Dozwolone opony", "Anvelope permise", "Neumáticos autorizados"],
  "Ce pneu n'est pas encore renseigné.": ["This tyre hasn't been filled in yet.", "Ta opona nie została jeszcze uzupełniona.", "Această anvelopă nu este încă completată.", "Este neumático aún no se ha rellenado."],
  "Aucun essieu défini sur ce véhicule.": ["No axle defined on this vehicle.", "Brak zdefiniowanej osi dla tego pojazdu.", "Nicio axă definită pe acest vehicul.", "Ningún eje definido en este vehículo."],

  // Interventions / missions
  "Nouvelle intervention": ["New intervention", "Nowa interwencja", "Intervenție nouă", "Nueva intervención"],
  "Nouvelle mission": ["New job", "Nowe zlecenie", "Misiune nouă", "Nuevo servicio"],
  "Nouvelle demande": ["New request", "Nowe zgłoszenie", "Cerere nouă", "Nueva solicitud"],
  "NOUVELLE DEMANDE": ["NEW REQUEST", "NOWE ZGŁOSZENIE", "CERERE NOUĂ", "NUEVA SOLICITUD"],
  "Mission terminée": ["Job completed", "Zlecenie zakończone", "Misiune finalizată", "Servicio finalizado"],
  "Missions à assigner": ["Jobs to assign", "Zlecenia do przypisania", "Misiuni de atribuit", "Servicios a asignar"],
  "Demande de mission envoyée": ["Job request sent", "Zgłoszenie wysłane", "Cerere de misiune trimisă", "Solicitud de servicio enviada"],
  "Demande de mission prise en charge": ["Job request taken on", "Zgłoszenie przyjęte", "Cerere de misiune preluată", "Solicitud de servicio asumida"],
  "Demande déclinée": ["Request declined", "Zgłoszenie odrzucone", "Cerere refuzată", "Solicitud rechazada"],
  "Demande déclinée — contactez Guido": ["Request declined — contact Guido", "Zgłoszenie odrzucone — skontaktuj się z Guido", "Cerere refuzată — contactează Guido", "Solicitud rechazada — contacta con Guido"],
  "Demande envoyée à Guido": ["Request sent to Guido", "Zgłoszenie wysłane do Guido", "Cerere trimisă către Guido", "Solicitud enviada a Guido"],
  "Décliner cette demande": ["Decline this request", "Odrzuć to zgłoszenie", "Refuză această cerere", "Rechazar esta solicitud"],
  "Demander une prise en charge": ["Request assistance", "Poproś o pomoc", "Solicită preluarea", "Solicitar asistencia"],
  "Prendre en charge moi-même": ["Handle it myself", "Zajmę się tym sam", "Preiau eu", "Encargarme yo mismo"],
  "Prenez une mission en charge depuis l'onglet Missions.": ["Take on a job from the Jobs tab.", "Przyjmij zlecenie w zakładce Zlecenia.", "Preia o misiune din fila Misiuni.", "Asume un servicio desde la pestaña Servicios."],
  "Valider la prise en charge": ["Confirm assignment", "Potwierdź przyjęcie", "Confirmă preluarea", "Confirmar la asignación"],
  "Intervenant": ["Technician", "Wykonawca", "Operator", "Operario"],
  "Intervenant (facultatif)": ["Technician (optional)", "Wykonawca (opcjonalnie)", "Operator (opțional)", "Operario (opcional)"],
  "Chauffeur": ["Driver", "Kierowca", "Șofer", "Conductor"],
  "Lieu du dépannage": ["Breakdown location", "Miejsce awarii", "Locul depanării", "Lugar de la avería"],
  "Zone d'intervention (optionnel)": ["Service area (optional)", "Obszar działania (opcjonalnie)", "Zonă de intervenție (opțional)", "Zona de intervención (opcional)"],
  "Fourniture du pneumatique": ["Tyre supply", "Dostawa opony", "Furnizarea anvelopei", "Suministro del neumático"],
  "Commander via Guido": ["Order via Guido", "Zamów przez Guido", "Comandă prin Guido", "Pedir vía Guido"],
  "Client déjà équipé": ["Customer already has the tyre", "Klient już ma oponę", "Clientul are deja anvelopa", "Cliente ya equipado"],
  "Emplacement(s) concerné(s)": ["Position(s) concerned", "Dotyczy pozycji", "Poziții vizate", "Posiciones afectadas"],
  "Emplacements": ["Positions", "Pozycje", "Poziții", "Posiciones"],
  "Élément": ["Item", "Element", "Element", "Elemento"],
  "Moment": ["Time of day", "Pora dnia", "Moment", "Momento"],
  "Motif": ["Reason", "Powód", "Motiv", "Motivo"],
  "Note": ["Note", "Notatka", "Notă", "Nota"],
  "Note (facultatif)": ["Note (optional)", "Notatka (opcjonalnie)", "Notă (opțional)", "Nota (opcional)"],
  "Précision (facultatif)": ["Detail (optional)", "Szczegół (opcjonalnie)", "Precizare (opțional)", "Detalle (opcional)"],
  "Message / spécificité (optionnel)": ["Message / special note (optional)", "Wiadomość / uwaga (opcjonalnie)", "Mesaj / specificitate (opțional)", "Mensaje / particularidad (opcional)"],
  "Observations…": ["Notes…", "Uwagi…", "Observații…", "Observaciones…"],
  "Prix (€)": ["Price (€)", "Cena (€)", "Preț (€)", "Precio (€)"],
  "Quantité": ["Quantity", "Ilość", "Cantitate", "Cantidad"],
  "Seuil d'alerte": ["Alert threshold", "Próg alertu", "Prag de alertă", "Umbral de alerta"],
  "en stock": ["in stock", "w magazynie", "în stoc", "en stock"],
  "Date": ["Date", "Data", "Dată", "Fecha"],
  "Période": ["Period", "Okres", "Perioadă", "Período"],
  "Toute période": ["Any period", "Dowolny okres", "Orice perioadă", "Cualquier período"],
  "Du": ["From", "Od", "De la", "Desde"],
  "Au": ["To", "Do", "Până la", "Hasta"],
  "au": ["to", "do", "până la", "a"],

  // Divers écrans / libellés
  "Rendez-vous": ["Appointments", "Terminy", "Programări", "Citas"],
  "Mes prochains rendez-vous": ["My upcoming appointments", "Moje nadchodzące terminy", "Următoarele mele programări", "Mis próximas citas"],
  "Aucun rendez-vous ce jour.": ["No appointment on this day.", "Brak terminów tego dnia.", "Nicio programare în această zi.", "Ninguna cita este día."],
  "Mois précédent": ["Previous month", "Poprzedni miesiąc", "Luna precedentă", "Mes anterior"],
  "Mois suivant": ["Next month", "Następny miesiąc", "Luna următoare", "Mes siguiente"],
  "Guido est indisponible ce jour-là, choisissez une autre date.": ["Guido is unavailable that day, choose another date.", "Guido jest niedostępny tego dnia, wybierz inną datę.", "Guido este indisponibil în acea zi, alege altă dată.", "Guido no está disponible ese día, elige otra fecha."],
  "Impossible de demander une date déjà passée.": ["You can't request a past date.", "Nie można wybrać minionej daty.", "Nu poți solicita o dată trecută.", "No se puede solicitar una fecha pasada."],
  "Déposer une facture": ["Upload an invoice", "Prześlij fakturę", "Încarcă o factură", "Subir una factura"],
  "Fichier PDF": ["PDF file", "Plik PDF", "Fișier PDF", "Archivo PDF"],
  "N° de facture": ["Invoice no.", "Nr faktury", "Nr. factură", "N.º de factura"],
  "Retrouvez et téléchargez vos factures Guido.": ["Find and download your Guido invoices.", "Znajdź i pobierz swoje faktury Guido.", "Găsește și descarcă facturile tale Guido.", "Encuentra y descarga tus facturas Guido."],
  "Coordonnées de contact": ["Contact details", "Dane kontaktowe", "Date de contact", "Datos de contacto"],
  "Coordonnées mises à jour": ["Contact details updated", "Dane kontaktowe zaktualizowane", "Date de contact actualizate", "Datos de contacto actualizados"],
  "Ces informations sont affichées aux clients et prestataires dans leur onglet « Contact ».": ["This information is shown to customers and providers in their “Contact” tab.", "Te informacje są widoczne dla klientów i usługodawców w zakładce „Kontakt”.", "Aceste informații sunt afișate clienților și prestatorilor în fila „Contact”.", "Esta información se muestra a clientes y proveedores en su pestaña «Contacto»."],
  "Une question ou une réclamation ? Contactez Guido.": ["A question or a complaint? Contact Guido.", "Pytanie lub reklamacja? Skontaktuj się z Guido.", "O întrebare sau o reclamație? Contactează Guido.", "¿Una pregunta o una reclamación? Contacta con Guido."],
  "Changer mon mot de passe": ["Change my password", "Zmień hasło", "Schimbă parola", "Cambiar mi contraseña"],
  "Activer les alertes": ["Enable alerts", "Włącz powiadomienia", "Activează alertele", "Activar las alertas"],
  "Activer les alertes sur cet appareil": ["Enable alerts on this device", "Włącz powiadomienia na tym urządzeniu", "Activează alertele pe acest dispozitiv", "Activar las alertas en este dispositivo"],
  "L'alarme s'arrête à l'acceptation": ["The alarm stops when accepted", "Alarm zatrzymuje się po akceptacji", "Alarma se oprește la acceptare", "La alarma se detiene al aceptar"],
  "Champs personnalisés": ["Custom fields", "Pola niestandardowe", "Câmpuri personalizate", "Campos personalizados"],
  "Champ obligatoire": ["Required field", "Pole wymagane", "Câmp obligatoriu", "Campo obligatorio"],
  "Libellé du champ": ["Field label", "Etykieta pola", "Eticheta câmpului", "Etiqueta del campo"],
  "Options (séparées par une virgule)": ["Options (comma-separated)", "Opcje (oddzielone przecinkiem)", "Opțiuni (separate prin virgulă)", "Opciones (separadas por coma)"],
  "Optionnel": ["Optional", "Opcjonalne", "Opțional", "Opcional"],
  "Déléguer la gestion du parc": ["Delegate fleet management", "Deleguj zarządzanie flotą", "Deleagă gestiunea parcului", "Delegar la gestión de la flota"],
  "Le prestataire choisi pourra renseigner les pneus et saisir des interventions sur ce parc, sans modifier la liste des véhicules ni voir vos autres clients.": ["The chosen provider will be able to fill in tyres and record interventions on this fleet, without changing the vehicle list or seeing your other customers.", "Wybrany usługodawca będzie mógł uzupełniać opony i wprowadzać interwencje dla tej floty, bez zmiany listy pojazdów ani wglądu w innych klientów.", "Prestatorul ales va putea completa anvelopele și înregistra intervenții pe acest parc, fără a modifica lista vehiculelor sau a vedea ceilalți clienți.", "El proveedor elegido podrá rellenar neumáticos y registrar intervenciones en esta flota, sin modificar la lista de vehículos ni ver a tus otros clientes."],
  "Clients actifs": ["Active customers", "Aktywni klienci", "Clienți activi", "Clientes activos"],
  "Prestataires actifs": ["Active providers", "Aktywni usługodawcy", "Prestatori activi", "Proveedores activos"],
  "Comptes au total": ["Total accounts", "Konta łącznie", "Total conturi", "Cuentas en total"],
  "Choisissez un client pour voir ses véhicules.": ["Choose a customer to see their vehicles.", "Wybierz klienta, aby zobaczyć jego pojazdy.", "Alege un client pentru a-i vedea vehiculele.", "Elige un cliente para ver sus vehículos."],
  "Choisissez au moins un type.": ["Choose at least one type.", "Wybierz co najmniej jeden typ.", "Alege cel puțin un tip.", "Elige al menos un tipo."],
  "Les parcs que Guido vous a confiés.": ["The fleets Guido has entrusted to you.", "Floty powierzone Ci przez Guido.", "Parcurile pe care Guido ți le-a încredințat.", "Las flotas que Guido te ha confiado."],
  "Aucun parc ne vous est confié pour le moment.": ["No fleet has been entrusted to you yet.", "Nie powierzono Ci jeszcze żadnej floty.", "Nu ți s-a încredințat niciun parc deocamdată.", "Aún no se te ha confiado ninguna flota."],
  "Vos véhicules suivis par Guido.": ["Your vehicles tracked by Guido.", "Twoje pojazdy śledzone przez Guido.", "Vehiculele tale monitorizate de Guido.", "Tus vehículos seguidos por Guido."],
  "Vos prises en charge et les disponibilités de Guido.": ["Your bookings and Guido's availability.", "Twoje zgłoszenia i dostępność Guido.", "Preluările tale și disponibilitatea Guido.", "Tus asistencias y la disponibilidad de Guido."],
  "Vos demandes des 3 derniers mois.": ["Your requests from the last 3 months.", "Twoje zgłoszenia z ostatnich 3 miesięcy.", "Cererile tale din ultimele 3 luni.", "Tus solicitudes de los últimos 3 meses."],
  "Vos missions terminées des 3 derniers mois.": ["Your completed jobs from the last 3 months.", "Twoje zakończone zlecenia z ostatnich 3 miesięcy.", "Misiunile tale finalizate din ultimele 3 luni.", "Tus servicios finalizados de los últimos 3 meses."],

  // Messages « aucun »
  "Aucun compte.": ["No account.", "Brak kont.", "Niciun cont.", "Ninguna cuenta."],
  "Aucun véhicule pour ce client.": ["No vehicle for this customer.", "Brak pojazdów dla tego klienta.", "Niciun vehicul pentru acest client.", "Ningún vehículo para este cliente."],
  "Aucun véhicule dans ce parc.": ["No vehicle in this fleet.", "Brak pojazdów w tej flocie.", "Niciun vehicul în acest parc.", "Ningún vehículo en esta flota."],
  "Aucun véhicule enregistré pour le moment.": ["No vehicle recorded yet.", "Brak zarejestrowanych pojazdów.", "Niciun vehicul înregistrat deocamdată.", "Ningún vehículo registrado por ahora."],
  "Aucune facture déposée.": ["No invoice uploaded.", "Brak przesłanych faktur.", "Nicio factură încărcată.", "Ninguna factura subida."],
  "Aucune facture disponible pour le moment.": ["No invoice available yet.", "Brak dostępnych faktur.", "Nicio factură disponibilă deocamdată.", "Ninguna factura disponible por ahora."],
  "Aucune intervention en cours.": ["No intervention in progress.", "Brak trwających interwencji.", "Nicio intervenție în curs.", "Ninguna intervención en curso."],
  "Aucune intervention enregistrée.": ["No intervention recorded.", "Brak zarejestrowanych interwencji.", "Nicio intervenție înregistrată.", "Ninguna intervención registrada."],
  "Aucune intervention enregistrée pour le moment.": ["No intervention recorded yet.", "Brak zarejestrowanych interwencji.", "Nicio intervenție înregistrată deocamdată.", "Ninguna intervención registrada por ahora."],
  "Aucune intervention terminée.": ["No completed intervention.", "Brak zakończonych interwencji.", "Nicio intervenție finalizată.", "Ninguna intervención finalizada."],
  "Aucune mission en cours.": ["No job in progress.", "Brak trwających zleceń.", "Nicio misiune în curs.", "Ningún servicio en curso."],
  "Aucune mission pour le moment.": ["No job yet.", "Brak zleceń.", "Nicio misiune deocamdată.", "Ningún servicio por ahora."],
  "Aucune mission terminée.": ["No completed job.", "Brak zakończonych zleceń.", "Nicio misiune finalizată.", "Ningún servicio finalizado."],
  "Aucune mission ne correspond à ces filtres.": ["No job matches these filters.", "Żadne zlecenie nie pasuje do filtrów.", "Nicio misiune nu corespunde acestor filtre.", "Ningún servicio coincide con estos filtros."],
  "Aucune référence en stock. Ajoutez-en dans l'onglet Stock.": ["No item in stock. Add some in the Stock tab.", "Brak pozycji w magazynie. Dodaj je w zakładce Magazyn.", "Nicio referință în stoc. Adaugă în fila Stoc.", "Ningún artículo en stock. Añade en la pestaña Stock."],
  "Aucune référence. Cliquez sur « Ajouter » pour créer votre stock.": ["No item. Click “Add” to create your stock.", "Brak pozycji. Kliknij „Dodaj”, aby utworzyć magazyn.", "Nicio referință. Apasă „Adaugă” pentru a crea stocul.", "Ningún artículo. Pulsa «Añadir» para crear tu stock."],

  // Rapport
  "Rapport d'intervention": ["Intervention report", "Raport interwencji", "Raport de intervenție", "Informe de intervención"],
  "Tous les rapports": ["All reports", "Wszystkie raporty", "Toate rapoartele", "Todos los informes"],
  "Historique de": ["History of", "Historia", "Istoricul", "Historial de"],
  "Détails": ["Details", "Szczegóły", "Detalii", "Detalles"],
  "Chargement…": ["Loading…", "Ładowanie…", "Se încarcă…", "Cargando…"],

  // Devis
  "Devis": ["Quote", "Wycena", "Deviz", "Presupuesto"],
  "Mes devis": ["My quotes", "Moje wyceny", "Devizele mele", "Mis presupuestos"],
  "Nouveau devis": ["New quote", "Nowa wycena", "Deviz nou", "Nuevo presupuesto"],
  "N° de devis": ["Quote no.", "Nr wyceny", "Nr. deviz", "N.º de presupuesto"],
  "Validité": ["Valid until", "Ważne do", "Valabilitate", "Validez"],
  "Prestations": ["Services", "Usługi", "Prestații", "Servicios"],
  "Désignation (ex. Changement pneu 315/80 R22.5)": ["Description (e.g. Tyre change 315/80 R22.5)", "Opis (np. wymiana opony 315/80 R22.5)", "Descriere (ex. schimbare anvelopă 315/80 R22.5)", "Descripción (ej. cambio de neumático 315/80 R22.5)"],
  "PU HT": ["Unit price excl. tax", "Cena jedn. netto", "Preț unitar fără TVA", "P. unit. sin IVA"],
  "Ajouter une ligne": ["Add a line", "Dodaj wiersz", "Adaugă o linie", "Añadir una línea"],
  "TVA (%)": ["VAT (%)", "VAT (%)", "TVA (%)", "IVA (%)"],
  "Total HT": ["Total excl. tax", "Suma netto", "Total fără TVA", "Total sin IVA"],
  "TVA": ["VAT", "VAT", "TVA", "IVA"],
  "Total TTC": ["Total incl. tax", "Suma brutto", "Total cu TVA", "Total con IVA"],
  "Conditions, précisions…": ["Terms, details…", "Warunki, szczegóły…", "Condiții, detalii…", "Condiciones, detalles…"],
  "Créer le devis": ["Create the quote", "Utwórz wycenę", "Creează devizul", "Crear el presupuesto"],
  "Création…": ["Creating…", "Tworzenie…", "Se creează…", "Creando…"],
  "Aucun devis pour le moment.": ["No quote yet.", "Brak wycen.", "Niciun deviz deocamdată.", "Ningún presupuesto por ahora."],
  "Aucun devis disponible pour le moment.": ["No quote available yet.", "Brak dostępnych wycen.", "Niciun deviz disponibil deocamdată.", "Ningún presupuesto disponible por ahora."],
  "Consultez vos devis Guido et acceptez-les en un geste.": ["View your Guido quotes and accept them in one tap.", "Przeglądaj wyceny Guido i akceptuj je jednym kliknięciem.", "Consultă devizele Guido și acceptă-le dintr-o atingere.", "Consulta tus presupuestos Guido y acéptalos con un toque."],
  "Accepter": ["Accept", "Akceptuj", "Acceptă", "Aceptar"],
  "Envoyé": ["Sent", "Wysłane", "Trimis", "Enviado"],
  "Accepté": ["Accepted", "Zaakceptowane", "Acceptat", "Aceptado"],
  "Devis créé": ["Quote created", "Wycena utworzona", "Deviz creat", "Presupuesto creado"],
  "Devis supprimé": ["Quote deleted", "Wycena usunięta", "Deviz șters", "Presupuesto eliminado"],
  "Devis accepté": ["Quote accepted", "Wycena zaakceptowana", "Deviz acceptat", "Presupuesto aceptado"],
  "Devis refusé": ["Quote refused", "Wycena odrzucona", "Deviz refuzat", "Presupuesto rechazado"],
  "Action impossible": ["Action not possible", "Akcja niemożliwa", "Acțiune imposibilă", "Acción imposible"],

  // Organisation
  "Mon organisation": ["My organisation", "Moja organizacja", "Organizația mea", "Mi organización"],
  "Ces informations s'affichent à côté de « Guido », pour toi et pour tes clients.": ["This information is shown next to “Guido”, for you and your customers.", "Te informacje są wyświetlane obok „Guido”, Tobie i Twoim klientom.", "Aceste informații apar lângă „Guido”, pentru tine și clienții tăi.", "Esta información se muestra junto a «Guido», para ti y tus clientes."],
  "Abonnement": ["Subscription", "Abonament", "Abonament", "Suscripción"],
  "Logo": ["Logo", "Logo", "Logo", "Logotipo"],
  "Ajouter un logo": ["Add a logo", "Dodaj logo", "Adaugă un logo", "Añadir un logotipo"],
  "Changer le logo": ["Change the logo", "Zmień logo", "Schimbă logoul", "Cambiar el logotipo"],
  "Nom de l'entreprise": ["Company name", "Nazwa firmy", "Numele firmei", "Nombre de la empresa"],
  "Aperçu de l'en-tête :": ["Header preview:", "Podgląd nagłówka:", "Previzualizare antet:", "Vista previa del encabezado:"],
  "Organisation indisponible.": ["Organisation unavailable.", "Organizacja niedostępna.", "Organizație indisponibilă.", "Organización no disponible."],
  "Envoi…": ["Uploading…", "Wysyłanie…", "Se încarcă…", "Subiendo…"],
  "Enregistrement…": ["Saving…", "Zapisywanie…", "Se salvează…", "Guardando…"],
  "Essai": ["Trial", "Okres próbny", "Probă", "Prueba"],
  "Organisation mise à jour": ["Organisation updated", "Organizacja zaktualizowana", "Organizație actualizată", "Organización actualizada"],
  "Logo mis à jour": ["Logo updated", "Logo zaktualizowane", "Logo actualizat", "Logotipo actualizado"],

  // Console super-admin (espaces / adherents)
  "Organisations": ["Organisations", "Organizacje", "Organizații", "Organizaciones"],
  "Créer un espace": ["Create a space", "Utwórz przestrzeń", "Creează un spațiu", "Crear un espacio"],
  "Les espaces de tes adhérents. Active ou suspends leur abonnement, ou crée un nouvel espace.": ["Your members' spaces. Activate or suspend their subscription, or create a new space.", "Przestrzenie Twoich członków. Aktywuj lub zawieś abonament albo utwórz nową przestrzeń.", "Spațiile aderenților tăi. Activează sau suspendă abonamentul, sau creează un spațiu nou.", "Los espacios de tus miembros. Activa o suspende su suscripción, o crea un nuevo espacio."],
  "Nouvel espace (organisation + son admin)": ["New space (organisation + its admin)", "Nowa przestrzeń (organizacja + jej administrator)", "Spațiu nou (organizație + administratorul său)", "Nuevo espacio (organización + su admin)"],
  "Nom de l'organisation": ["Organisation name", "Nazwa organizacji", "Numele organizației", "Nombre de la organización"],
  "Nom de l'admin": ["Admin name", "Imię administratora", "Numele administratorului", "Nombre del admin"],
  "E-mail de l'admin (identifiant de connexion)": ["Admin email (login)", "E-mail administratora (login)", "E-mailul administratorului (autentificare)", "Correo del admin (identificador)"],
  "Créer l'espace et générer le lien": ["Create the space and generate the link", "Utwórz przestrzeń i wygeneruj link", "Creează spațiul și generează linkul", "Crear el espacio y generar el enlace"],
  "L'espace démarre avec 1 mois d'essai. L'admin ne verra que ses propres données.": ["The space starts with a 1-month trial. The admin will only see their own data.", "Przestrzeń startuje z miesięcznym okresem próbnym. Administrator zobaczy tylko swoje dane.", "Spațiul începe cu o lună de probă. Administratorul va vedea doar propriile date.", "El espacio empieza con 1 mes de prueba. El admin solo verá sus propios datos."],
  "Aucune organisation.": ["No organisation.", "Brak organizacji.", "Nicio organizație.", "Ninguna organización."],
  "Espace créé — lien d'invitation de l'admin": ["Space created — admin invitation link", "Przestrzeń utworzona — link zaproszenia administratora", "Spațiu creat — linkul de invitație al administratorului", "Espacio creado — enlace de invitación del admin"],
  "Envoie ce lien à ton confrère : il choisit son mot de passe et accède à son espace.": ["Send this link to your colleague: they choose their password and access their space.", "Wyślij ten link koledze: wybierze hasło i uzyska dostęp do swojej przestrzeni.", "Trimite acest link colegului tău: își alege parola și accesează spațiul.", "Envía este enlace a tu colega: elige su contraseña y accede a su espacio."],
  "Espace suspendu": ["Space suspended", "Przestrzeń zawieszona", "Spațiu suspendat", "Espacio suspendido"],
  "L'accès à cet espace est momentanément suspendu. Contactez Guido pour le réactiver.": ["Access to this space is temporarily suspended. Contact Guido to reactivate it.", "Dostęp do tej przestrzeni jest chwilowo zawieszony. Skontaktuj się z Guido, aby go przywrócić.", "Accesul la acest spațiu este suspendat temporar. Contactează Guido pentru reactivare.", "El acceso a este espacio está suspendido temporalmente. Contacta con Guido para reactivarlo."],
  "Espace activé": ["Space activated", "Przestrzeń aktywowana", "Spațiu activat", "Espacio activado"],

  // Filtres parc
  "Filtrer": ["Filter", "Filtruj", "Filtrează", "Filtrar"],
  "Tous": ["All", "Wszystkie", "Toate", "Todos"],
  "Toutes": ["All", "Wszystkie", "Toate", "Todas"],
  "Tous les clients": ["All customers", "Wszyscy klienci", "Toți clienții", "Todos los clientes"],

  // Placeholders instructifs
  "Ex. Michelin": ["e.g. Michelin", "np. Michelin", "ex. Michelin", "ej. Michelin"],
  "Ex. 315/70 R22.5": ["e.g. 315/70 R22.5", "np. 315/70 R22.5", "ex. 315/70 R22.5", "ej. 315/70 R22.5"],
  "Ex. 315/80 R22.5": ["e.g. 315/80 R22.5", "np. 315/80 R22.5", "ex. 315/80 R22.5", "ej. 315/80 R22.5"],
  "Ex. Tracteur, Porteur, Remorque": ["e.g. Tractor, Rigid, Trailer", "np. Ciągnik, Pojazd sztywny, Naczepa", "ex. Cap tractor, Autoportant, Remorcă", "ej. Tractora, Rígido, Remolque"],
  "Ex. Karim Bensaïd": ["e.g. Karim Bensaïd", "np. Karim Bensaïd", "ex. Karim Bensaïd", "ej. Karim Bensaïd"],
  "Ex. Dépannage Martin": ["e.g. Martin Breakdown", "np. Pomoc drogowa Martin", "ex. Depanare Martin", "ej. Asistencia Martin"],
  "Ex. Île-de-France": ["e.g. Greater Paris", "np. region paryski", "ex. regiunea Paris", "ej. región de París"],
  "Ex. N° de commande": ["e.g. Order no.", "np. nr zamówienia", "ex. nr. comandă", "ej. n.º de pedido"],
  "Ex. 2026-042": ["e.g. 2026-042", "np. 2026-042", "ex. 2026-042", "ej. 2026-042"],
  "Ex. A6 sortie 14, aire de Nemours": ["e.g. A6 exit 14, Nemours rest area", "np. A6 zjazd 14, parking Nemours", "ex. A6 ieșirea 14, zona Nemours", "ej. A6 salida 14, área de Nemours"],
  "Ex. Camion en sous-sol, accès poids lourd difficile, pneu déjà démonté…": ["e.g. Truck in basement, difficult HGV access, tyre already removed…", "np. Ciężarówka w podziemiu, trudny dojazd, opona już zdjęta…", "ex. Camion la subsol, acces dificil, anvelopă deja demontată…", "ej. Camión en sótano, acceso difícil, neumático ya desmontado…"],
  "Ex. salon, rendez-vous perso…": ["e.g. trade show, personal appointment…", "np. targi, sprawy osobiste…", "ex. târg, programare personală…", "ej. feria, cita personal…"],
  "Ex. 2 — alerte quand le stock descend à ce niveau": ["e.g. 2 — alert when stock drops to this level", "np. 2 — alert, gdy stan spadnie do tego poziomu", "ex. 2 — alertă când stocul scade la acest nivel", "ej. 2 — alerta cuando el stock baje a este nivel"],
  "contact@societe.fr": ["contact@company.com", "kontakt@firma.pl", "contact@firma.ro", "contacto@empresa.es"],
  "vous@societe.fr": ["you@company.com", "ty@firma.pl", "tu@firma.ro", "tu@empresa.es"],

  // Mots courts / repères
  "Astuce : créez un compte prestataire pour répartir, ou prenez la mission en charge vous-même.": ["Tip: create a provider account to dispatch, or handle the job yourself.", "Wskazówka: utwórz konto usługodawcy, aby rozdzielać zlecenia, albo zajmij się sam.", "Sfat: creează un cont de prestator pentru a repartiza, sau preia tu misiunea.", "Consejo: crea una cuenta de proveedor para repartir, o encárgate tú mismo."],
  "ou répartir à un prestataire": ["or dispatch to a provider", "albo przydziel usługodawcy", "sau repartizează unui prestator", "o asignar a un proveedor"],
  "Préc.": ["Prev.", "Poprz.", "Prec.", "Ant."],
  "Au moins un type.": ["At least one type.", "Co najmniej jeden typ.", "Cel puțin un tip.", "Al menos un tipo."],
};

/* -- Motifs avec nombres/variables (textes composés) -- */
const PATTERNS = [
  { re: /^(\d+)\s+essieux?\s+à vérifier$/, t: {
      en: (m) => `${m[1]} ${m[1] === '1' ? 'axle' : 'axles'} to check`,
      pl: (m) => `${m[1]} ${m[1] === '1' ? 'oś' : 'osi'} do sprawdzenia`,
      ro: (m) => `${m[1]} ${m[1] === '1' ? 'axă' : 'axe'} de verificat`,
      es: (m) => `${m[1]} ${m[1] === '1' ? 'eje' : 'ejes'} a revisar` } },
  { re: /^(\d+)\s+pneus?\s+à changer$/, t: {
      en: (m) => `${m[1]} ${m[1] === '1' ? 'tyre' : 'tyres'} to replace`,
      pl: (m) => `${m[1]} ${m[1] === '1' ? 'opona' : 'opon'} do wymiany`,
      ro: (m) => `${m[1]} ${m[1] === '1' ? 'anvelopă' : 'anvelope'} de schimbat`,
      es: (m) => `${m[1]} ${m[1] === '1' ? 'neumático' : 'neumáticos'} a cambiar` } },
  { re: /^(\d+)\s+à vérifier$/, t: {
      en: (m) => `${m[1]} to check`, pl: (m) => `${m[1]} do sprawdzenia`,
      ro: (m) => `${m[1]} de verificat`, es: (m) => `${m[1]} a revisar` } },
  { re: /^(\d+)\s+pneus?$/, t: {
      en: (m) => `${m[1]} ${m[1] === '1' ? 'tyre' : 'tyres'}`,
      pl: (m) => `${m[1]} ${m[1] === '1' ? 'opona' : 'opon'}`,
      ro: (m) => `${m[1]} ${m[1] === '1' ? 'anvelopă' : 'anvelope'}`,
      es: (m) => `${m[1]} ${m[1] === '1' ? 'neumático' : 'neumáticos'}` } },
  { re: /^(\d+)\s+véhicules?$/, t: {
      en: (m) => `${m[1]} ${m[1] === '1' ? 'vehicle' : 'vehicles'}`,
      pl: (m) => `${m[1]} ${m[1] === '1' ? 'pojazd' : 'pojazdów'}`,
      ro: (m) => `${m[1]} ${m[1] === '1' ? 'vehicul' : 'vehicule'}`,
      es: (m) => `${m[1]} ${m[1] === '1' ? 'vehículo' : 'vehículos'}` } },
  { re: /^Inspection · pneu (\d+) \/ (\d+)$/, t: {
      en: (m) => `Inspection · tyre ${m[1]} / ${m[2]}`,
      pl: (m) => `Inspekcja · opona ${m[1]} / ${m[2]}`,
      ro: (m) => `Inspecție · anvelopă ${m[1]} / ${m[2]}`,
      es: (m) => `Inspección · neumático ${m[1]} / ${m[2]}` } },
];

/* -- Traduction d'une chaîne -- */
function translateStr(txt, lang) {
  if (lang === 'fr' || !txt) return null;
  const key = txt.trim();
  if (!key || !/[A-Za-zÀ-ÿ]/.test(key)) return null;
  const i = ORDER.indexOf(lang);
  const d = DICT[key];
  if (d && d[i]) return txt.replace(key, d[i]);
  for (const p of PATTERNS) {
    const mm = key.match(p.re);
    if (mm && p.t[lang]) return txt.replace(key, p.t[lang](mm));
  }
  return null;
}

/* -- Application au DOM -- */
let observer = null;
let curLang = 'fr';

function sweep(lang) {
  // Textes
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const tag = n.parentNode && n.parentNode.nodeName;
    if (tag === 'SCRIPT' || tag === 'STYLE') continue;
    if (lang === 'fr') {
      if (n.__tr !== undefined && n.nodeValue === n.__tr && n.__fr !== undefined) n.nodeValue = n.__fr;
      n.__tr = undefined;
      continue;
    }
    // Si la valeur courante n'est pas notre dernière traduction, c'est que React
    // a (ré)écrit le texte source -> on mémorise ce nouveau français.
    if (n.__tr === undefined || n.nodeValue !== n.__tr) n.__fr = n.nodeValue;
    const tr = translateStr(n.__fr, lang);
    if (tr != null) { if (n.nodeValue !== tr) n.nodeValue = tr; n.__tr = tr; }
    else n.__tr = undefined;
  }
  // Attributs
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((el) => {
    ATTRS.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      const memFr = '__fr_' + a, memTr = '__tr_' + a;
      if (lang === 'fr') {
        if (el[memTr] !== undefined && el.getAttribute(a) === el[memTr] && el[memFr] !== undefined) el.setAttribute(a, el[memFr]);
        el[memTr] = undefined;
        return;
      }
      if (el[memTr] === undefined || el.getAttribute(a) !== el[memTr]) el[memFr] = el.getAttribute(a);
      const tr = translateStr(el[memFr], lang);
      if (tr != null) { if (el.getAttribute(a) !== tr) el.setAttribute(a, tr); el[memTr] = tr; }
      else el[memTr] = undefined;
    });
  });
}

function run() {
  if (!observer) return;
  observer.disconnect();
  try { sweep(curLang); } finally {
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
}

export function installAutoTranslate() {
  curLang = getLang();
  document.documentElement.lang = curLang;
  if (observer) return;
  let scheduled = false;
  observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; run(); });
  });
  run();
}

export function applyTranslations(lang) {
  curLang = lang;
  setLang(lang);
  document.documentElement.lang = lang;
  run();
}
