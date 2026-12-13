# WorthPick legal texts. Edit here, then run:  python tools/build_legal.py
# <mark> = must be completed before launch. Drafts: have them checked by a legal professional.
EMAIL = "omarsiddique.sit@gmail.com"
UPDATED = {"en": "3 December 2026", "fr": "3 décembre 2026", "es": "3 de diciembre de 2026", "it": "3 dicembre 2026",
           "de": "3. Dezember 2026", "ru": "3 декабря 2026 г.", "zh": "2026年12月3日"}
NOTE = {
    "en": 'Draft prepared for WorthPick. Items marked <mark>to complete</mark> must be filled in before launch, and the texts should be checked by a legal professional.',
    "fr": 'Brouillon préparé pour WorthPick. Les éléments marqués <mark>à compléter</mark> doivent être remplis avant la mise en ligne, et les textes vérifiés par un professionnel du droit.',
}
LAST = {"en": "Last updated", "fr": "Dernière mise à jour", "es": "Última actualización", "it": "Ultimo aggiornamento", "de": "Zuletzt aktualisiert", "ru": "Обновлено", "zh": "最后更新"}

L = {"en": {}, "fr": {}, "es": {}, "it": {}, "de": {}, "ru": {}, "zh": {}}

# ---------------------------------------------------------------- ENGLISH
L["en"]["legal-notice"] = ("Legal notice", "Mentions légales", "Who publishes and hosts WorthPick.", f"""
<h2>Publisher</h2>
<p>WorthPick is published by <strong>Omar Siddique</strong>, sole trader (micro-entreprise, France).<br>
Registered with the RCS of Rennes under number 989 562 665 (SIREN 989 562 665)<br>
Address: 32 Cours de Bilbao, 35200 Rennes, France<br>
Email: <a href="mailto:{EMAIL}">{EMAIL}</a><br>
Publication director: Omar Siddique.</p>
<h2>Host</h2>
<p>GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States. <mark>Add Cloudflare, Inc. if the site runs through Cloudflare.</mark></p>
<h2>Activity</h2>
<p>WorthPick presents a selection of products and links to the brands' official stores or authorized retailers. WorthPick sells nothing and takes no payment for products. Some links are affiliate links: see <a href="affiliate-disclosure.html">Affiliate disclosure</a>.</p>
<h2>Trademarks</h2>
<p>Brand and product names belong to their owners and are used only to identify the products. WorthPick is not affiliated with or endorsed by these brands unless clearly stated.</p>
<h2>Images and content</h2>
<p>The WorthPick name, logo, texts and design belong to the publisher. Product images come only from affiliate programs that allow their use, from our own photos, or from properly licensed sources. If you believe content infringes your rights, write to us and we will remove it promptly.</p>
<h2>Contact</h2>
<p><a href="mailto:{EMAIL}?subject=WorthPick">{EMAIL}</a></p>""")

L["en"]["privacy"] = ("Privacy policy", "Politique de confidentialité", "WorthPick collects no personal data. Here is exactly what happens when you visit.", f"""
<h2>The short version</h2>
<p>WorthPick has no accounts, no sign-up, no ads, no analytics and no tracking cookies. We do not collect your name, address or payment details. You buy on the brand's own website, under its own privacy policy.</p>
<h2>What stays on your device</h2>
<ul class="rules__list"><li>Your light or dark choice, saved picks, recently viewed picks and mini-game best score are stored in your own browser (local storage). They never reach us. Clearing your browser data removes them.</li>
<li>Whether you have already seen the welcome screen and the support message, and your compare list, are kept only for the current visit (session storage).</li>
<li>These are not cookies and are not used to identify or follow you, so no consent is needed for them.</li></ul>
<h2>When you email us</h2>
<p>If you write to us, we use your email address and message only to answer you, and delete them within 12 months. <mark>to complete: confirm the retention period</mark></p>
<h2>When you click "See the offer"</h2>
<p>You leave WorthPick for the brand's or retailer's website. That site, and the affiliate network, may set their own cookies to record that the visit came from WorthPick. Their privacy policies apply there.</p>
<h2>Videos and other embeds</h2>
<p>Embedded content such as videos only loads after you click on it. Before that click, nothing is sent to the video platform.</p>
<h2>Statistics</h2>
<p>WorthPick currently uses no analytics. If we add one, it will be a privacy-friendly tool without cookies, or a tool that only starts after you accept it in "Privacy choices". This page will name it.</p>
<h2>Hosting</h2>
<p>The site is hosted on GitHub Pages. Like any host, GitHub may keep technical logs such as IP addresses for security.</p>
<h2>Comments</h2>
<p>When comments open, they will run on GitHub Discussions (giscus). Posting needs a GitHub account and follows GitHub's privacy policy.</p>
<h2>Your rights</h2>
<p>Under the GDPR you can ask to see, correct or delete any data we hold about you: <a href="mailto:{EMAIL}">{EMAIL}</a>. You can also complain to the CNIL (cnil.fr).</p>""")

L["en"]["cookies"] = ("Cookie policy", "Politique cookies", "WorthPick sets no cookies. Here is the full list of what the site stores.", """
<h2>Cookies set by WorthPick</h2>
<p><strong>None.</strong> WorthPick sets no cookies, no advertising trackers and no analytics. That is why there is no cookie banner.</p>
<h2>What the site stores in your browser</h2>
<div class="table-wrap"><table class="legal-table"><thead><tr><th>Name</th><th>Purpose</th><th>Where</th><th>Kept</th></tr></thead><tbody>
<tr><td>wp-theme</td><td>Your light or dark choice</td><td>Local storage</td><td>Until you clear it</td></tr>
<tr><td>wp-saved</td><td>Your saved picks</td><td>Local storage</td><td>Until you clear it</td></tr>
<tr><td>wp-recent</td><td>Picks you opened recently</td><td>Local storage</td><td>Until you clear it</td></tr>
<tr><td>wp-game-best</td><td>Your mini-game best score</td><td>Local storage</td><td>Until you clear it</td></tr>
<tr><td>wp-consent</td><td>Your privacy choices</td><td>Local storage</td><td>6 months</td></tr>
<tr><td>wp-intro, wp-popup, wp-compare, wp-wipe</td><td>Remember the welcome screen, support message, compare list and page transition during one visit</td><td>Session storage</td><td>Until you close the tab</td></tr>
</tbody></table></div>
<p>These are strictly necessary for features you use, stay on your device and are never sent to us.</p>
<h2>Cookies from other websites</h2>
<p>When you click "See the offer", the store and its affiliate network may set cookies on their own website. When you click to play an embedded video, the video platform may set cookies. Those sites' policies apply.</p>
<h2>Your choices</h2>
<p>Open <button type="button" class="link-btn" data-privacy-choices>Privacy choices</button> at any time. If we ever add optional statistics, they stay off until you accept them, and refusing is as easy as accepting.</p>""")

L["en"]["terms"] = ("Terms of use", "Conditions générales d'utilisation", "The simple rules for using WorthPick.", f"""
<h2>The service</h2>
<p>WorthPick is a free website that presents products and links to official brand stores and authorized retailers. WorthPick sells nothing: any purchase is a contract between you and the seller.</p>
<h2>Prices, stock and ratings</h2>
<p>Prices, stock, ratings and return policies can change after the date shown on each pick. The seller's website always shows the final price and conditions.</p>
<h2>No promises we cannot keep</h2>
<p>Our descriptions are opinions based on our checks. We make no guaranteed results and no health claims, including for fitness products.</p>
<h2>Reviews and ratings</h2>
<p>We never write fake reviews. Ratings come from the named source, with the date we checked them.</p>
<h2>Halal note</h2>
<p>"Halal-screened" means we looked for obvious issues. It is not a religious certification.</p>
<h2>Links to other websites</h2>
<p>We are not responsible for other websites' content, products, delivery or after-sales service.</p>
<h2>Comments and messages</h2>
<p>Be respectful. We may remove comments that are offensive, misleading, spam or off topic.</p>
<h2>Intellectual property</h2>
<p>You may share links to WorthPick. Copying its texts, logo or design requires our permission. Brand names belong to their owners.</p>
<h2>Liability</h2>
<p>We check picks carefully but cannot guarantee that every detail is error-free or up to date. Tell us about any mistake: <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
<h2>Law</h2>
<p>These terms follow French law. The French version prevails.</p>""")

L["en"]["refunds"] = ("Refunds and returns", "Remboursements et retours", "WorthPick sells nothing, so returns and refunds are handled by each store.", """
<h2>Who handles your order</h2>
<p>When you buy through "See the offer", you buy directly from the brand's store or the authorized retailer. Payment, delivery, returns, refunds and warranty are handled by that seller, under its own conditions.</p>
<h2>Your rights in the EU</h2>
<p>For most online purchases from a seller in the EU you have a 14-day right of withdrawal and a 2-year legal guarantee of conformity. Each pick shows the seller's return policy as we checked it.</p>
<h2>If something goes wrong</h2>
<p>Contact the seller first, using the order confirmation they sent you. If a pick on WorthPick was wrong or misleading, tell us so we can fix it.</p>
<h2>Donations</h2>
<p>Donations to support WorthPick are voluntary. <mark>to complete: refund rule of the chosen donation provider</mark></p>""")

L["en"]["affiliate-disclosure"] = ("Affiliate disclosure", "Liens affiliés", "How WorthPick earns money, in plain words.", """
<h2>How it works</h2>
<p>Some "See the offer" buttons are affiliate links. If you buy after clicking one, the store may pay WorthPick a small commission. The price you pay is the same.</p>
<h2>How we mark them</h2>
<p>Every page with offers says so above the picks, and every affiliate link is marked as sponsored in the page code, as French and EU advertising rules require.</p>
<h2>What it never changes</h2>
<p>Commissions never decide what we pick or how we describe it. We only list originals from official brand stores and authorized retailers, with the rating source and the date we checked.</p>
<h2>Programs</h2>
<p><mark>to complete: list each affiliate program once accepted</mark>. If WorthPick joins the Amazon Associates program, this sentence is required: « En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises. »</p>
<h2>Sponsored content</h2>
<p>WorthPick has no paid placements today. If we add some, they will be labelled "Sponsored" and kept apart from "Our picks".</p>""")

L["en"]["accessibility"] = ("Accessibility", "Accessibilité", "WorthPick aims to work for everyone, with any device and any ability.", f"""
<h2>Our target</h2>
<p>WorthPick follows the Web Content Accessibility Guidelines (WCAG) 2.1, level AA.</p>
<h2>What we do</h2>
<ul class="rules__list"><li>Text contrast of at least 4.5 to 1 in light and dark mode.</li>
<li>Everything works with a keyboard, with a visible orange focus ring; Esc closes menus and panels.</li>
<li>Images have text descriptions; decorative ones are hidden from screen readers.</li>
<li>Clear button names such as "See the offer", never "Click here".</li>
<li>All animations stop when your device asks for reduced motion.</li>
<li>Text can be zoomed to 200% without losing content.</li></ul>
<h2>Known limits</h2>
<p>The 3D models are decorative; everything they link to is also available as normal links. Pages in other languages are being added.</p>
<h2>Tell us</h2>
<p>Found a barrier? Write to <a href="mailto:{EMAIL}?subject=Accessibility">{EMAIL}</a> and we will fix it.</p>""")

# ---------------------------------------------------------------- FRANÇAIS
L["fr"]["legal-notice"] = ("Mentions légales", "Legal notice", "Qui édite et héberge WorthPick.", f"""
<h2>Éditeur du site</h2>
<p>WorthPick est édité par <strong>Omar Siddique</strong>, entrepreneur individuel (micro-entreprise).<br>
Immatriculé au RCS de Rennes sous le numéro 989 562 665 (SIREN 989 562 665)<br>
Adresse : 32 Cours de Bilbao, 35200 Rennes, France<br>
E-mail : <a href="mailto:{EMAIL}">{EMAIL}</a><br>
Directeur de la publication : Omar Siddique.</p>
<h2>Hébergeur</h2>
<p>GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. <mark>Ajouter Cloudflare, Inc. si le site passe par Cloudflare.</mark></p>
<h2>Activité</h2>
<p>WorthPick présente une sélection de produits et renvoie vers les boutiques officielles des marques ou des revendeurs agréés. WorthPick ne vend rien et n'encaisse aucun paiement de produit. Certains liens sont des liens d'affiliation : voir <a href="affiliate-disclosure.html">Liens affiliés</a>.</p>
<h2>Marques</h2>
<p>Les noms de marques et de produits appartiennent à leurs titulaires et ne servent qu'à identifier les produits. WorthPick n'est ni affilié ni approuvé par ces marques, sauf mention contraire.</p>
<h2>Images et contenus</h2>
<p>Le nom WorthPick, le logo, les textes et la mise en page appartiennent à l'éditeur. Les images de produits proviennent uniquement de programmes d'affiliation qui en autorisent l'usage, de nos propres photos ou de sources sous licence. Si un contenu porte atteinte à vos droits, écrivez-nous : nous le retirerons rapidement.</p>
<h2>Contact</h2>
<p><a href="mailto:{EMAIL}?subject=WorthPick">{EMAIL}</a></p>""")

L["fr"]["privacy"] = ("Politique de confidentialité", "Privacy policy", "WorthPick ne collecte aucune donnée personnelle. Voici exactement ce qui se passe lors de votre visite.", f"""
<h2>En bref</h2>
<p>WorthPick n'a ni compte, ni inscription, ni publicité, ni outil de statistiques, ni cookie de suivi. Nous ne collectons ni votre nom, ni votre adresse, ni vos moyens de paiement. Vous achetez sur le site de la marque, selon sa propre politique de confidentialité.</p>
<h2>Ce qui reste sur votre appareil</h2>
<ul class="rules__list"><li>Votre choix de mode clair ou sombre, vos favoris, les produits consultés récemment et votre meilleur score au mini-jeu sont stockés dans votre navigateur (stockage local). Ils ne nous parviennent jamais. Effacer les données du navigateur les supprime.</li>
<li>L'écran d'accueil déjà vu, le message de soutien et votre liste de comparaison ne sont gardés que pendant la visite (stockage de session).</li>
<li>Ce ne sont pas des cookies et ils ne servent pas à vous identifier ni à vous suivre : aucun consentement n'est nécessaire.</li></ul>
<h2>Quand vous nous écrivez</h2>
<p>Si vous nous écrivez, votre adresse e-mail et votre message servent uniquement à vous répondre et sont supprimés sous 12 mois. <mark>à compléter : confirmer la durée de conservation</mark></p>
<h2>Quand vous cliquez sur « See the offer »</h2>
<p>Vous quittez WorthPick pour le site de la marque ou du revendeur. Ce site et le réseau d'affiliation peuvent déposer leurs propres cookies pour enregistrer que la visite vient de WorthPick. Leurs politiques s'appliquent.</p>
<h2>Vidéos et contenus intégrés</h2>
<p>Les contenus intégrés, comme les vidéos, ne se chargent qu'après votre clic. Avant ce clic, rien n'est envoyé à la plateforme vidéo.</p>
<h2>Statistiques</h2>
<p>WorthPick n'utilise aujourd'hui aucun outil de statistiques. Si nous en ajoutons un, ce sera un outil respectueux de la vie privée sans cookie, ou un outil qui ne démarre qu'après votre accord dans « Choix de confidentialité ». Cette page le nommera.</p>
<h2>Hébergement</h2>
<p>Le site est hébergé par GitHub Pages. Comme tout hébergeur, GitHub peut conserver des journaux techniques, comme les adresses IP, pour la sécurité.</p>
<h2>Commentaires</h2>
<p>Les commentaires utiliseront GitHub Discussions (giscus). Publier nécessite un compte GitHub et suit la politique de confidentialité de GitHub.</p>
<h2>Vos droits</h2>
<p>Selon le RGPD, vous pouvez demander l'accès, la rectification ou la suppression de toute donnée vous concernant : <a href="mailto:{EMAIL}">{EMAIL}</a>. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>""")

L["fr"]["cookies"] = ("Politique cookies", "Cookie policy", "WorthPick ne dépose aucun cookie. Voici la liste complète de ce que le site stocke.", """
<h2>Cookies déposés par WorthPick</h2>
<p><strong>Aucun.</strong> WorthPick ne dépose ni cookie, ni traceur publicitaire, ni outil de statistiques. C'est pourquoi il n'y a pas de bandeau cookies.</p>
<h2>Ce que le site stocke dans votre navigateur</h2>
<div class="table-wrap"><table class="legal-table"><thead><tr><th>Nom</th><th>Rôle</th><th>Où</th><th>Durée</th></tr></thead><tbody>
<tr><td>wp-theme</td><td>Votre choix clair ou sombre</td><td>Stockage local</td><td>Jusqu'à effacement</td></tr>
<tr><td>wp-saved</td><td>Vos favoris</td><td>Stockage local</td><td>Jusqu'à effacement</td></tr>
<tr><td>wp-recent</td><td>Produits consultés récemment</td><td>Stockage local</td><td>Jusqu'à effacement</td></tr>
<tr><td>wp-game-best</td><td>Votre meilleur score au mini-jeu</td><td>Stockage local</td><td>Jusqu'à effacement</td></tr>
<tr><td>wp-consent</td><td>Vos choix de confidentialité</td><td>Stockage local</td><td>6 mois</td></tr>
<tr><td>wp-intro, wp-popup, wp-compare, wp-wipe</td><td>Écran d'accueil, message de soutien, comparaison et transition pendant une visite</td><td>Stockage de session</td><td>Jusqu'à fermeture de l'onglet</td></tr>
</tbody></table></div>
<p>Ces éléments sont strictement nécessaires aux fonctions que vous utilisez, restent sur votre appareil et ne nous sont jamais envoyés.</p>
<h2>Cookies d'autres sites</h2>
<p>En cliquant sur « See the offer », la boutique et son réseau d'affiliation peuvent déposer des cookies sur leur propre site. En lançant une vidéo intégrée, la plateforme vidéo peut en déposer. Leurs politiques s'appliquent.</p>
<h2>Vos choix</h2>
<p>Ouvrez <button type="button" class="link-btn" data-privacy-choices>Choix de confidentialité</button> à tout moment. Si nous ajoutons un jour des statistiques facultatives, elles resteront désactivées jusqu'à votre accord, et refuser sera aussi simple qu'accepter.</p>""")

L["fr"]["terms"] = ("Conditions générales d'utilisation", "Terms of use", "Les règles simples pour utiliser WorthPick.", f"""
<h2>Le service</h2>
<p>WorthPick est un site gratuit qui présente des produits et renvoie vers les boutiques officielles des marques et des revendeurs agréés. WorthPick ne vend rien : tout achat est un contrat entre vous et le vendeur.</p>
<h2>Prix, stock et notes</h2>
<p>Les prix, le stock, les notes et les conditions de retour peuvent changer après la date indiquée sur chaque produit. Le site du vendeur affiche toujours le prix et les conditions définitifs.</p>
<h2>Pas de promesses impossibles</h2>
<p>Nos descriptions sont des avis fondés sur nos vérifications. Nous ne promettons aucun résultat garanti ni aucun effet sur la santé, y compris pour les produits de fitness.</p>
<h2>Avis et notes</h2>
<p>Nous n'écrivons jamais de faux avis. Les notes proviennent de la source indiquée, avec la date de vérification.</p>
<h2>Mention halal</h2>
<p>« Halal-screened » signifie que nous avons cherché les problèmes évidents. Ce n'est pas une certification religieuse.</p>
<h2>Liens vers d'autres sites</h2>
<p>Nous ne sommes pas responsables du contenu, des produits, de la livraison ou du service après-vente des autres sites.</p>
<h2>Commentaires et messages</h2>
<p>Restez respectueux. Nous pouvons supprimer les commentaires offensants, trompeurs, publicitaires ou hors sujet.</p>
<h2>Propriété intellectuelle</h2>
<p>Vous pouvez partager les liens de WorthPick. Copier ses textes, son logo ou sa mise en page nécessite notre accord. Les marques appartiennent à leurs titulaires.</p>
<h2>Responsabilité</h2>
<p>Nous vérifions les produits avec soin mais ne pouvons garantir que chaque détail est exact ou à jour. Signalez-nous toute erreur : <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
<h2>Droit applicable</h2>
<p>Ces conditions sont soumises au droit français. La version française fait foi.</p>""")

L["fr"]["refunds"] = ("Remboursements et retours", "Refunds and returns", "WorthPick ne vend rien : les retours et remboursements sont gérés par chaque boutique.", """
<h2>Qui gère votre commande</h2>
<p>En achetant via « See the offer », vous achetez directement auprès de la boutique de la marque ou du revendeur agréé. Paiement, livraison, retours, remboursements et garantie sont gérés par ce vendeur, selon ses conditions.</p>
<h2>Vos droits dans l'UE</h2>
<p>Pour la plupart des achats en ligne auprès d'un vendeur de l'UE, vous disposez d'un droit de rétractation de 14 jours et de la garantie légale de conformité de 2 ans. Chaque produit indique la politique de retour du vendeur telle que nous l'avons vérifiée.</p>
<h2>En cas de problème</h2>
<p>Contactez d'abord le vendeur, avec la confirmation de commande qu'il vous a envoyée. Si une fiche WorthPick était fausse ou trompeuse, dites-le-nous pour que nous la corrigions.</p>
<h2>Dons</h2>
<p>Les dons pour soutenir WorthPick sont volontaires. <mark>à compléter : règle de remboursement du prestataire de dons choisi</mark></p>""")

L["fr"]["affiliate-disclosure"] = ("Liens affiliés", "Affiliate disclosure", "Comment WorthPick gagne de l'argent, en mots simples.", """
<h2>Fonctionnement</h2>
<p>Certains boutons « See the offer » sont des liens d'affiliation. Si vous achetez après avoir cliqué, la boutique peut verser une petite commission à WorthPick. Le prix que vous payez est le même.</p>
<h2>Comment nous les signalons</h2>
<p>Chaque page présentant des offres l'indique au-dessus des produits, et chaque lien d'affiliation est marqué comme sponsorisé dans le code de la page, comme l'exigent les règles françaises et européennes sur la publicité.</p>
<h2>Ce que cela ne change jamais</h2>
<p>Les commissions ne décident jamais de nos choix ni de nos descriptions. Nous ne présentons que des originaux de boutiques officielles et de revendeurs agréés, avec la source de la note et la date de vérification.</p>
<h2>Programmes</h2>
<p><mark>à compléter : liste des programmes d'affiliation une fois acceptés</mark>. Si WorthPick rejoint le programme Partenaires d'Amazon, cette phrase est obligatoire : « En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises. »</p>
<h2>Contenu sponsorisé</h2>
<p>WorthPick n'a aujourd'hui aucun emplacement payant. Si nous en ajoutons, ils seront marqués « Sponsorisé » et séparés de « Nos sélections ».</p>""")

L["fr"]["accessibility"] = ("Accessibilité", "Accessibility", "WorthPick veut fonctionner pour tout le monde, sur tout appareil.", f"""
<h2>Notre objectif</h2>
<p>WorthPick suit les règles WCAG 2.1, niveau AA.</p>
<h2>Ce que nous faisons</h2>
<ul class="rules__list"><li>Contraste du texte d'au moins 4,5 pour 1 en mode clair et sombre.</li>
<li>Tout fonctionne au clavier, avec un contour orange visible ; Échap ferme les menus et panneaux.</li>
<li>Les images ont une description ; les images décoratives sont ignorées par les lecteurs d'écran.</li>
<li>Des boutons clairs comme « See the offer », jamais « Cliquez ici ».</li>
<li>Les animations s'arrêtent si votre appareil demande moins de mouvement.</li>
<li>Le texte peut être agrandi à 200 % sans perte de contenu.</li></ul>
<h2>Limites connues</h2>
<p>Les modèles 3D sont décoratifs ; tout ce vers quoi ils mènent existe aussi en liens classiques. Le reste du site est en cours de traduction.</p>
<h2>Signalez-nous</h2>
<p>Un obstacle ? Écrivez à <a href="mailto:{EMAIL}?subject=Accessibilite">{EMAIL}</a> et nous le corrigerons.</p>""")

# ---------------------------------------------------------------- PRIVACY IN OTHER LANGUAGES
L["es"]["privacy"] = ("Política de privacidad", "Privacy policy", "WorthPick no recoge ningún dato personal. Esto es exactamente lo que ocurre cuando nos visitas.", f"""
<h2>En resumen</h2>
<p>WorthPick no tiene cuentas, registro, anuncios, herramientas de estadísticas ni cookies de seguimiento. No recogemos tu nombre, dirección ni datos de pago. Compras en la web de la marca, bajo su propia política de privacidad.</p>
<h2>Lo que se queda en tu dispositivo</h2>
<ul class="rules__list"><li>Tu modo claro u oscuro, tus favoritos, los productos vistos y tu récord del minijuego se guardan en tu navegador (almacenamiento local). Nunca nos llegan.</li>
<li>La pantalla de bienvenida, el mensaje de apoyo y tu lista de comparación solo se guardan durante la visita.</li>
<li>No son cookies ni sirven para identificarte o seguirte, así que no requieren consentimiento.</li></ul>
<h2>Si nos escribes</h2>
<p>Usamos tu correo y tu mensaje solo para responderte y los borramos en un plazo de 12 meses.</p>
<h2>Al pulsar «See the offer»</h2>
<p>Sales de WorthPick hacia la web de la marca o del distribuidor. Esa web y la red de afiliación pueden usar sus propias cookies. Se aplican sus políticas.</p>
<h2>Vídeos y contenidos integrados</h2>
<p>Solo se cargan después de que hagas clic. Antes, no se envía nada a la plataforma.</p>
<h2>Estadísticas</h2>
<p>WorthPick no usa estadísticas. Si añadimos alguna, será sin cookies o solo tras tu aceptación en «Privacy choices».</p>
<h2>Alojamiento</h2>
<p>El sitio está alojado en GitHub Pages, que puede guardar registros técnicos como direcciones IP por seguridad.</p>
<h2>Tus derechos</h2>
<p>Según el RGPD puedes pedir acceso, corrección o borrado de tus datos: <a href="mailto:{EMAIL}">{EMAIL}</a>. También puedes reclamar ante la CNIL (cnil.fr) o tu autoridad de protección de datos.</p>
<p><em>La versión francesa prevalece en caso de diferencia.</em></p>""")

L["it"]["privacy"] = ("Informativa sulla privacy", "Privacy policy", "WorthPick non raccoglie dati personali. Ecco esattamente cosa succede quando ci visiti.", f"""
<h2>In breve</h2>
<p>WorthPick non ha account, registrazione, pubblicità, statistiche né cookie di tracciamento. Non raccogliamo nome, indirizzo o dati di pagamento. Acquisti sul sito del marchio, secondo la sua informativa.</p>
<h2>Cosa resta sul tuo dispositivo</h2>
<ul class="rules__list"><li>Tema chiaro o scuro, preferiti, prodotti visti di recente e record del minigioco restano nel tuo browser (archiviazione locale). Non ci arrivano mai.</li>
<li>Schermata di benvenuto, messaggio di supporto e lista di confronto restano solo durante la visita.</li>
<li>Non sono cookie e non servono a identificarti o seguirti: non serve il consenso.</li></ul>
<h2>Se ci scrivi</h2>
<p>Usiamo la tua email e il messaggio solo per risponderti e li cancelliamo entro 12 mesi.</p>
<h2>Quando clicchi «See the offer»</h2>
<p>Lasci WorthPick per il sito del marchio o del rivenditore, che con la rete di affiliazione può usare i propri cookie. Valgono le loro informative.</p>
<h2>Video e contenuti incorporati</h2>
<p>Si caricano solo dopo il tuo clic. Prima, nulla viene inviato alla piattaforma.</p>
<h2>Statistiche</h2>
<p>WorthPick non usa statistiche. Se ne aggiungeremo, saranno senza cookie o attive solo dopo il tuo consenso in «Privacy choices».</p>
<h2>Hosting</h2>
<p>Il sito è ospitato su GitHub Pages, che può conservare log tecnici come gli indirizzi IP per sicurezza.</p>
<h2>I tuoi diritti</h2>
<p>Secondo il GDPR puoi chiedere accesso, rettifica o cancellazione dei tuoi dati: <a href="mailto:{EMAIL}">{EMAIL}</a>. Puoi anche rivolgerti alla CNIL (cnil.fr) o al Garante privacy.</p>
<p><em>In caso di differenze prevale la versione francese.</em></p>""")

L["de"]["privacy"] = ("Datenschutzerklärung", "Privacy policy", "WorthPick erhebt keine personenbezogenen Daten. So läuft dein Besuch genau ab.", f"""
<h2>Kurz gesagt</h2>
<p>WorthPick hat keine Konten, keine Anmeldung, keine Werbung, keine Statistik-Tools und keine Tracking-Cookies. Wir erheben weder Namen noch Adresse noch Zahlungsdaten. Du kaufst auf der Website der Marke, nach deren Datenschutzerklärung.</p>
<h2>Was auf deinem Gerät bleibt</h2>
<ul class="rules__list"><li>Heller oder dunkler Modus, Merkliste, zuletzt angesehene Produkte und dein Minispiel-Rekord liegen in deinem Browser (lokaler Speicher). Sie erreichen uns nie.</li>
<li>Willkommensbildschirm, Unterstützungs-Hinweis und Vergleichsliste bleiben nur während des Besuchs gespeichert.</li>
<li>Das sind keine Cookies und sie dienen nicht dazu, dich zu erkennen oder zu verfolgen; eine Einwilligung ist nicht nötig.</li></ul>
<h2>Wenn du uns schreibst</h2>
<p>Wir nutzen deine E-Mail-Adresse und Nachricht nur für die Antwort und löschen sie innerhalb von 12 Monaten.</p>
<h2>Wenn du auf „See the offer“ klickst</h2>
<p>Du verlässt WorthPick und gehst zur Website der Marke oder des Händlers. Diese und das Affiliate-Netzwerk können eigene Cookies setzen. Dort gelten deren Regeln.</p>
<h2>Videos und eingebettete Inhalte</h2>
<p>Sie laden erst nach deinem Klick. Vorher wird nichts an die Plattform gesendet.</p>
<h2>Statistiken</h2>
<p>WorthPick nutzt keine Statistik. Kommt eine hinzu, dann ohne Cookies oder erst nach deiner Zustimmung unter „Privacy choices“.</p>
<h2>Hosting</h2>
<p>Die Website liegt bei GitHub Pages, das aus Sicherheitsgründen technische Protokolle wie IP-Adressen speichern kann.</p>
<h2>Deine Rechte</h2>
<p>Nach der DSGVO kannst du Auskunft, Berichtigung oder Löschung verlangen: <a href="mailto:{EMAIL}">{EMAIL}</a>. Du kannst dich auch bei der CNIL (cnil.fr) oder deiner Datenschutzbehörde beschweren.</p>
<p><em>Bei Abweichungen gilt die französische Fassung.</em></p>""")

L["ru"]["privacy"] = ("Политика конфиденциальности", "Privacy policy", "WorthPick не собирает персональные данные. Вот что именно происходит, когда вы заходите на сайт.", f"""
<h2>Коротко</h2>
<p>На WorthPick нет аккаунтов, регистрации, рекламы, аналитики и следящих cookie. Мы не собираем ваше имя, адрес или платёжные данные. Покупка происходит на сайте бренда по его правилам.</p>
<h2>Что остаётся на вашем устройстве</h2>
<ul class="rules__list"><li>Светлая или тёмная тема, избранное, недавно просмотренные товары и рекорд мини-игры хранятся в вашем браузере (локальное хранилище). Они никогда не попадают к нам.</li>
<li>Экран приветствия, сообщение о поддержке и список сравнения хранятся только во время визита.</li>
<li>Это не cookie, и они не служат для вашей идентификации или отслеживания, поэтому согласие не требуется.</li></ul>
<h2>Если вы нам пишете</h2>
<p>Мы используем ваш адрес и сообщение только для ответа и удаляем их в течение 12 месяцев.</p>
<h2>Когда вы нажимаете «See the offer»</h2>
<p>Вы переходите на сайт бренда или продавца. Он и партнёрская сеть могут использовать свои cookie. Действуют их правила.</p>
<h2>Видео и встроенный контент</h2>
<p>Загружаются только после вашего нажатия. До этого платформе ничего не передаётся.</p>
<h2>Статистика</h2>
<p>WorthPick не использует аналитику. Если она появится, то без cookie или только после вашего согласия в «Privacy choices».</p>
<h2>Хостинг</h2>
<p>Сайт размещён на GitHub Pages, который может хранить технические журналы, например IP-адреса, для безопасности.</p>
<h2>Ваши права</h2>
<p>По GDPR вы можете запросить доступ, исправление или удаление ваших данных: <a href="mailto:{EMAIL}">{EMAIL}</a>. Вы также можете обратиться в CNIL (cnil.fr).</p>
<p><em>При расхождениях действует французская версия.</em></p>""")

L["zh"]["privacy"] = ("隐私政策", "Privacy policy", "WorthPick 不收集任何个人数据。以下是您访问时的具体情况。", f"""
<h2>简要说明</h2>
<p>WorthPick 没有账户、注册、广告、统计工具或跟踪 Cookie。我们不收集您的姓名、地址或支付信息。您在品牌官网购买，适用其隐私政策。</p>
<h2>保存在您设备上的内容</h2>
<ul class="rules__list"><li>浅色或深色模式、收藏、最近浏览的商品和小游戏最高分保存在您的浏览器中（本地存储），从不发送给我们。</li>
<li>欢迎页面、支持提示和对比列表仅在本次访问期间保存。</li>
<li>这些不是 Cookie，也不用于识别或跟踪您，因此无需同意。</li></ul>
<h2>当您给我们写信</h2>
<p>我们仅用您的邮箱和留言回复您，并在 12 个月内删除。</p>
<h2>当您点击「See the offer」</h2>
<p>您将离开 WorthPick，前往品牌或授权零售商网站。该网站及联盟网络可能设置自己的 Cookie，适用其政策。</p>
<h2>视频和嵌入内容</h2>
<p>只有在您点击后才会加载。点击前不会向平台发送任何信息。</p>
<h2>统计</h2>
<p>WorthPick 目前不使用统计工具。如将来添加，将不使用 Cookie，或仅在您于「Privacy choices」中同意后启用。</p>
<h2>托管</h2>
<p>本站托管于 GitHub Pages，GitHub 可能出于安全原因保存 IP 地址等技术日志。</p>
<h2>您的权利</h2>
<p>根据 GDPR，您可以要求查阅、更正或删除您的数据：<a href="mailto:{EMAIL}">{EMAIL}</a>。您也可以向 CNIL（cnil.fr）投诉。</p>
<p><em>如有差异，以法文版本为准。</em></p>""")

PAGES = ["legal-notice", "privacy", "cookies", "terms", "refunds", "affiliate-disclosure", "accessibility"]
FOOTER_LABELS = {
    "en": {"legal-notice": "Legal notice", "privacy": "Privacy policy", "cookies": "Cookie policy", "terms": "Terms of use", "refunds": "Refunds and returns", "affiliate-disclosure": "Affiliate disclosure", "accessibility": "Accessibility", "choices": "Privacy choices"},
}
