# Jhilmil imitation jewellery

A 3D shop website for imitation jewellery. It is plain HTML, CSS and JavaScript, so any static host can serve it.

The brand, products, prices and policies are samples. Replace them before taking orders.

## Change the shop

Everything is in `index.html`:

- `SHOP`: WhatsApp number, delivery charge and free delivery limit
- `ITEMS`: products, prices, stone colours, sizes and descriptions

Delivery and returns wording also appears under "Before you order".

## Files

- `index.html`: the website
- `jewel.js`: the 3D jewellery models
- `jewel.bundle.js`: built from `jewel.js`; this is what the website loads
- `img/`: product pictures, named `<product>-<stone>.webp`
- `render/`: tools for previewing the site and remaking the pictures

## Work on it

Needs Node.js. From the `render` folder:

```
npm install
npm start          # preview at http://localhost:8080
npm run bundle     # after changing jewel.js
npm run export     # write each piece out for the photo renderer
```

The product pictures are path-traced renders of the same 3D models, made with Blender:

```
pip install bpy numpy pillow
python photo.py ../img 26 /tmp/pieces/*.json
```

The 3D uses [three.js](https://threejs.org), under the MIT licence in `three.LICENSE.txt`.
