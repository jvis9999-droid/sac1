const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');

async function createContactSheet() {
  const frames = [
    'out/storyboard_1.jpg',
    'out/storyboard_2.jpg',
    'out/storyboard_3.jpg',
    'out/storyboard_4.jpg',
    'out/storyboard_5.jpg'
  ];
  
  const images = await Promise.all(frames.map(f => loadImage(f)));
  
  const thumbW = 768;
  const thumbH = 432;
  const gap = 20;
  const totalW = thumbW * 5 + gap * 4;
  const totalH = thumbH + 60;
  
  const canvas = createCanvas(totalW, totalH);
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, totalW, totalH);
  
  const labels = ['Shot 1: Vault', 'Shot 2: Torn Paper Split', 'Shot 3: Desk Wide', 'Shot 4: Desk Wide 2', 'Shot 5: Quote Card'];
  
  for (let i = 0; i < 5; i++) {
    const x = i * (thumbW + gap);
    const y = 40;
    ctx.drawImage(images[i], x, y, thumbW, thumbH);
    
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], x + thumbW/2, 25);
    
    ctx.font = '16px monospace';
    ctx.fillStyle = '#666666';
    const frameNums = [45, 105, 195, 240, 264];
    ctx.fillText(`Frame ${frameNums[i]}`, x + thumbW/2, totalH - 15);
  }
  
  const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
  fs.writeFileSync('out/storyboard.jpg', buffer);
  console.log('Contact sheet created: out/storyboard.jpg');
}

createContactSheet().catch(console.error);