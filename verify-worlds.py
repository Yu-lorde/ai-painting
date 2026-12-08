from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageOps
from tempfile import TemporaryDirectory
with sync_playwright() as api, TemporaryDirectory() as tmp:
 exe=next(x for x in [Path('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'),Path('C:/Program Files/Google/Chrome/Application/chrome.exe'),Path(api.chromium.executable_path)] if x.exists())
 browser=api.chromium.launch(executable_path=str(exe),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1120,'height':730},reduced_motion='reduce')
 errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8173/?view=three-worlds',wait_until='networkidle')
 views=[]
 for i in [0,1,2]:
  page.locator('#shelf button').nth(i).click()
  page.wait_for_timeout(230)
  scene=page.locator('.stage')
  f=Path(tmp)/f'{i}.jpg';scene.screenshot(path=f,type='jpeg',quality=86);views.append(Image.open(f).copy())
  page.locator('#enter').click()
  for pos in ['150','580','920']:
   page.locator('#routePosition').fill(pos)
   page.wait_for_timeout(150)
   if pos=='580':
    f=Path(tmp)/f'interior{i}.jpg';page.screenshot(path=f,type='jpeg',quality=85);views.append(ImageOps.fit(Image.open(f),(1120,500)))
  page.locator('#flight').click();page.locator('#compare').click();page.locator('#exit').click();page.locator('#leave').click()
  print('verified',i,flush=True)
 w,h=750,310
 sheet=Image.new('RGB',(w*2,h*3))
 for j,im in enumerate(views):sheet.paste(ImageOps.fit(im,(w,h)),(j%2*w,j//2*h))
 sheet.save('three-worlds-review.jpg',quality=93)
 page.set_viewport_size({'width':390,'height':844});page.locator('#enter').click();page.locator('#routePosition').fill('250');page.locator('#leave').click()
 assert page.evaluate('document.documentElement.scrollWidth')==390
 assert not errors,errors
 browser.close()
