const file = document.getElementById('file');
const audio = document.getElementById('audio');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const sealFace = new Image();
sealFace.src = 'imgs/Face.png';

const fatSeal = new Image();
fatSeal.src = 'imgs/fatseal.png';

file.onchange = () => {
    if(!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
};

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

    const radius = 40;
    const barWidth = (Math.PI * 2 * radius) / (data.length * 0.5);

    let pivotX = canvas.width / 2;
    let pivotY = canvas.height / 2;

    for(let i = 0; i < data.length; i++){
        let angle = (Math.PI * 2) * (i / data.length);
    
        ctx.save();
        ctx.translate(pivotX, pivotY);
        ctx.rotate(angle);

        const height = Math.max(data[i]*2, radius);
        const x = -barWidth/2;
        const y = radius;
        ctx.fillRect(x, y, barWidth, height);
        
        ctx.restore();
    }

    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(fatSeal, 0, 0, canvas.width, canvas.height);    

    requestAnimationFrame(draw);
}