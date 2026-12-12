/* Each tuple defines the step, the accepted choice, the alternative and its visible result. */
window.practiceDecisions = {
    '3.3':[0,'Hölzer kreuzweise auflegen','Hölzer parallel auflegen','Hölzer liegen gekreuzt'],
    '3.6':[0,'Drei Stämme gemeinsam ausrichten','Einen Stamm weglassen','Drei Stämme liegen bereit'],
    '3.7':[1,'Zugrichtung am Bund prüfen','Zugrichtung ignorieren','Lastrichtung geprüft'],
    '3.8':[1,'Sicherung am Haken kontrollieren','Offenen Haken verwenden','Haken kontrolliert'],
    '3.9':[1,'Kettenenden drallfrei auslegen','Kette verdreht lassen','Kette drallfrei'],
    '4.2':[0,'Über die Sprossen aufrichten','Über den Holm aufrichten','Sprossenverfahren gewählt'],
    '4.3':[0,'Leiter auf dem Holm ablegen','Leiter flach ablegen','Leiter liegt auf dem Holm'],
    '4.4':[0,'Fußende am Widerlager positionieren','Kopfende am Widerlager positionieren','Fußende positioniert'],
    '6.1.5':[0,'Kammnägel bereitstellen','Glatte Nägel auswählen','Kammnägel bereit'],
    '6.2.3':[1,'Scheibe für Steinzeug wählen','Scheibe für Metall wählen','Steintrennscheibe gewählt'],
    '6.3.2':[1,'Rohr mit Schutzbacken einspannen','Rohr lose ablegen','Rohr eingespannt'],
    '6.3.3':[1,'Metallsägeblatt einsetzen','Holzsägeblatt einsetzen','Metallsägeblatt eingesetzt'],
    '6.3.4':[4,'Stillstand abwarten','Mit drehender Scheibe ablegen','Scheibe steht'],
    '6.3.5':[5,'Jacke bis oben schließen','Jacke offen lassen','Jacke geschlossen'],
    '6.3.6':[1,'Brennbares Material entfernen','Material im Arbeitsbereich belassen','Arbeitsbereich geräumt'],
    '7.1':[1,'Last unterbauen','Last frei angehoben lassen','Unterbau gesetzt'],
    '7.2':[0,'Last gegen Verschieben sichern','Last ungesichert anheben','Last gegen Verschieben gesichert'],
    '7.3':[0,'Schlauch kontrollieren und auslegen','Schlauch ungeprüft verwenden','Schlauch kontrolliert'],
    '7.4':[4,'Last mit Unterlegholz sichern','Last frei angehoben lassen','Last unterbaut'],
    '7.5':[1,'Geeigneten Festpunkt wählen','Lose Ausstattung als Festpunkt wählen','Festpunkt gewählt'],
    '7.6':[0,'Seil vor dem Lösen entspannen','Verankerung unter Zug lösen','Seil entspannt'],
    '7.7':[3,'Beide Hebekissen anschließen','Nur ein Hebekissen anschließen','Zwei Kissen angeschlossen'],
    '7.8':[1,'An der Kante eine Gummimatte einsetzen','Kissen direkt an der Kante ansetzen','Kantenschutz liegt'],
    '9.1':[2,'Gefahrenbereich markieren','Kegel neben dem Materialstapel lassen','Gefahrenbereich markiert'],
    '10.1':[2,'Gurte schließen','Gurte offen lassen','Gurte geschlossen'],
    '10.3':[3,'Leitungen auslegen und kuppeln','Kupplungen offen lassen','Leitungen gekuppelt'],
    '10.4':[2,'Jacke vollständig schließen','Jacke offen lassen','Jacke geschlossen'],
    '10.5':[2,'Übungsrohr fixieren','Rohr frei auflegen','Rohr fixiert'],
    '10.6':[1,'Bedienposten einteilen','Bedienposten unbesetzt lassen','Bedienposten eingeteilt'],
    '10.7':[7,'Partnerkontrolle einholen','Partnerkontrolle überspringen','Partnerkontrolle erfolgt']
};

// Staged rope paths are schematic. Each row represents a playable checkpoint.
window.logKnots = {
    '3.4': [
        ['Rundholz ablegen','Rundholz aufstellen','M289 138H373'],
        ['Umschlingungen kreuzen und Ende unterführen','Umschlingungen nebeneinander liegen lassen','M285 127q26-30 39 5t27 4q-3-24-17-23t-14 25l52 24'],
        ['Halbschlag ergänzen und Überhang prüfen','Freies Ende lose lassen','M344 146q-9-18 7-22t12 21l17 11']
    ],
    '3.5': [
        ['Rundholz ablegen','Rundholz aufstellen','M290 138H373'],
        ['Bucht um das Holz legen und beide Enden durchführen','Nur ein Ende durch die Bucht führen','M284 124q27-30 57-10q24 15 0 29q-26 13-38-9l66 22m-63-14 63 22'],
        ['Halbschlag zur Sicherung setzen','Lose Bucht liegen lassen','M347 148q-7-18 8-20t12 20l15 10']
    ]
};
