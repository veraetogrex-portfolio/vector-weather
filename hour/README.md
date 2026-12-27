# VECTOR Weather — Best Hour on the Lake

**Pull the sun down and the whole sky catches fire.**

![VECTOR Weather — Best Hour on the Lake preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/vector-weather/hour](https://veraetogrex-portfolio.github.io/vector-weather/hour/)

One Saturday on one lake: find the hour without rain, the shore without wind and the best light, and the app tells you when to leave. Rain, lightning, waves, clouds and the sunset are painted by one shader over one photo; the app only feeds it a few numbers. Vanilla HTML/CSS/JS, zero dependencies.

## Try it

- It rains at 2 PM, 92%. Drag the time handle to 6 PM: the storm clears and the Rain tab turns into a tick, Dry.
- Click Wind. Drag the point along the shore from North dock to East cove, behind the ridge: 18 mph drops to 2 mph and the waves become a mirror.
- Click Light and pull the sun down to the ridge. The colour in the sky peaks at 7:12 PM.
- Click Plan. The lake folds into a card: leave at 6:24 PM, sunset at 7:12 PM, the rain is back at 9 PM. Press Remind me.
- The plan is honest: pick a rainy hour or a windy shore and it says so, and the ticks go away.
- Back to now returns to 2 PM and the rain.
- Keyboard: Tab to a handle and use the arrow keys, Enter and Space press the buttons. With reduced motion turned on in the system, changes happen at once and the weather stands still.

The layout is made for a desktop. On a phone the whole app is scaled to the screen, so small text is hard to read. Without WebGL 2 the app shows the photo of the lake and the controls still work.

## Use it

Four files and two folders, no build step:

```
index.html   markup: scene, panels, plan, tabs
style.css    styles
script.js    logic: forecast, handles, ticks, plan
scene.js     the shader: rain, lightning, waves, clouds, sun
assets/      lake.jpg, sky.png (where the sky is), a portrait, and photos.js for opening from disk
fonts/       Geist, Chakra Petch
```

Download the repo and open `hour/index.html`, or copy `hour/` into your project.

`photos.js` holds the same lake and sky mask as data URLs, because a browser does not give a file from disk to WebGL. If you open the app only from a server, you can delete it.

## License

MIT
