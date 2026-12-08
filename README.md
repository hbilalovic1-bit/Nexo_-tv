# NEXO TV

Početni PWA prototip NEXO TV za Android i Windows.

## Pokretanje
- Otvorite `index.html` u pregledaču radi lokalnog pregleda.
- Za instalaciju kao PWA, postavite ceo folder na HTTPS hosting (npr. GitHub Pages) i otvorite adresu u Chrome/Edge.
- Android: Chrome meni → Install app / Add to Home screen.
- Windows: Edge/Chrome meni → Install NEXO TV.

Service worker i instalacija zahtevaju HTTPS (ili localhost).

## Važno
Kanali su demonstracioni. Ne postoje stvarni TV prenosi dok se ne dodaju legalni video URL-ovi. U `js/app.js` popunite `src` polje odgovarajućeg kanala HLS `.m3u8` ili MP4 izvorom za koji imate prava emitovanja.
Ugrađeni HTML video plejer podržava MP4 i većinu HLS izvora zavisno od pregledača. Za širu HLS podršku može se naknadno dodati hls.js biblioteka.
