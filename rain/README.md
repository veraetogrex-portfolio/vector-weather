# VECTOR Weather — Rain at 17:00

**Rain hits San Francisco at 17:00, four screens agree**

![VECTOR Weather — Rain at 17:00 preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/vector-weather/rain](https://veraetogrex-portfolio.github.io/vector-weather/rain/) · **Mockup:** [full-screen version](https://veraetogrex-portfolio.github.io/vector-weather/rain/mockup/vector-weather-rain.html)

A light desktop weather app for San Francisco where one hourly forecast runs through four screens: pick 17:00 on Today and the card turns from sun to rain while the rain band on a map of the bay reaches the city; the radar shows the same band moving east hour by hour, the week marks 17:00 as the peak of the day and the saved cities compare that hour. One data set across all four screens. Vanilla HTML/CSS/JS, zero dependencies.

## Try it

- The app opens on Today in San Francisco, Wed, Dec 9 at 14:00: Now · 16°, Partly cloudy, rain chance 10% over a photo of the bay, the hours of the day below and a mini rain radar where the rain band is still over the ocean, west of the city.
- Click 17:00 in the hours: the card turns into the 17:00 forecast — the sun gives way to rain, 16° drops to 14°, the rain chance reads 80% — wind and humidity follow, and on the mini map the band moves east until it reaches the San Francisco pin: 14° · 80%.
- Click Open radar: the same band on a large map of the bay at the same hour, with the pin, a timeline from Now to 19:00, the hour's forecast, an intensity legend and layers. Click 18:00: the band moves on east towards Oakland, the pin stays put and reads 13° · 65%. Try the Temperature and Wind layers or the play button.
- Click Week: seven days with their temperature ranges; for Wed, Dec 9 the chance of rain by hour peaks at 17:00 · 80% and falls to 18:00 · 65%. Point at any bar to read its hour, or pick another day.
- Click Cities: four saved cities at the peak hour of the picked day — at 17:00 San Francisco 14° · 80%, Oakland 16° · 20%, Berkeley 15° · 30%, Daly City 13° · 85% — on cards and on a map of the bay. Type in the search to find a saved city.
- View today's forecast on San Francisco brings Today back at Now. °C / °F in the header switches the units everywhere. Every number comes from one data set.

## Use it

Three files, no build step, no dependencies:

```
index.html   markup
style.css    styles
script.js    logic
```

Download the repo and open `rain/index.html`, or copy the three files from `rain/` into your project.

## License

MIT
