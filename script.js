const file = document.getElementById('file');
const imgfile = document.getElementById('imgfile');
const reset_imgfile = document.getElementById('reset_imgfile')

const audio = document.getElementById('audio');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const sealFace = new Image();
sealFace.src = 'imgs/Face.png';

const fatSeal = new Image();
resetFatSeal();

const heart = new Image();
heart.src = 'imgs/heart.png';

file.onchange = () => {
    if(!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
};

imgfile.onchange = () => {
    if(!imgfile.files.length) return;

    fatSeal.src = URL.createObjectURL(imgfile.files[0]);
}

reset_imgfile.onclick = resetFatSeal;
function resetFatSeal(){
    fatSeal.src = 'imgs/fatseal.png';
}

let audioCtx;
let analyzer;
let data;

audio.onplay = () => {
    if(!audioCtx){
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 256;

        data = new Uint8Array(analyzer.frequencyBinCount);
        draw();
    }

    audioCtx.resume();
};

function draw(){
    analyzer.getByteFrequencyData(data);
    
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let dataLength = data.length * 0.6;

    const radius = 40;
    const barWidth = (Math.PI * 2 * radius) / (dataLength * 0.5);

    let pivotX = canvas.width / 2;
    let pivotY = canvas.height / 2;

    for(let i = 0; i < dataLength; i++){
        let angle = (Math.PI * 2) * (i / dataLength);
    
        ctx.save();
        ctx.translate(pivotX, pivotY);
        ctx.rotate(angle);

        const height = Math.max(data[i]*1.5, radius/2);
        const x = -barWidth/2;
        const y = radius;
        ctx.fillRect(x, y, barWidth, height);
        
        ctx.restore();
    }
    
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(fatSeal, 0, 0, canvas.width, canvas.height);

    ctx.globalCompositeOperation = 'source-over';
    let size = radius * 2.5;
    ctx.drawImage(heart, canvas.width/2 - size/2, canvas.height/2 - size/2, size, size);

    requestAnimationFrame(draw);
}