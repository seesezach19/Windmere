import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'
export default defineConfig({
  plugins:[{
    name:'windmere-entrance',
    transformIndexHtml(html,{bundle}){
      const start=readFileSync(new URL('./keep/entrance.js',import.meta.url),'utf8')
      // Match TextureLoader's anonymous image requests so the browser can
      // start the entire landscape in parallel with the main JS bundle.
      const links=Object.keys(bundle||{}).filter(file=>/\.(webp|jpg|png)$/.test(file))
        .map(file=>`  <link rel="preload" as="image" crossorigin href="/${file}" fetchpriority="low">`).join('\n')
      return html.replace('<!-- entrance-controller -->',()=>'<script>'+start+'</script>').replace('</head>',links+'\n</head>')
    }
  }],
  // Blender locks the destination on Windows while it writes a render.
  // Only the landscape assets in model/ are imported by the web viewer.
  server:{watch:{ignored:['**/.qa/**','**/model/*.blend*','**/model/*.png']}},
  build:{
    // The whole scene is available on first frame, including the Three.js runtime.
    modulePreload:false,
    chunkSizeWarningLimit:720
  }
})
