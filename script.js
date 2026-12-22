// Due to the message that was posted in Advent's Bulletin today,
// I followed the guide and wrote some of the code by hand to understand it.
// You should be able to reduce time about 20-40m mostliikely.
// But most of the. time was me trying to experiment and getting the bars rotate in a circular way working.
// I also had a failed version where I was going to make the bars seals with rainbows, so yeah.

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
    loadNewAudio();
};

function loadNewAudio(stopped){
    if(!audioCtx){
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 256;

        data = new Uint8Array(analyzer.frequencyBinCount);
        draw(stopped);
    }

    audioCtx.resume();
}

let maxStrength = 0;
function draw(stopped){
    analyzer.getByteFrequencyData(data);
    
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let dataLength = data.length * 0.6;

    const radius = 40;
    const barWidth = (Math.PI * 2 * radius) / (dataLength * 0.5);

    let pivotX = canvas.width / 2;
    let pivotY = canvas.height / 2;

    //let minStrength = dataLength*(radius/2);
    let strength = 0;
    for(let i = 0; i < dataLength; i++){
        let angle = (Math.PI * 2) * (i / dataLength);
    
        ctx.save();
        ctx.translate(pivotX, pivotY);
        ctx.rotate(angle);

        const height = Math.max(data[i]*1.5, radius/2);
        strength += height;
        const x = -barWidth/2;
        const y = radius;
        ctx.fillRect(x, y, barWidth * 1.25, height);
        
        ctx.restore();
    }

    if(strength > maxStrength) maxStrength = strength;
    
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(fatSeal, 0, 0, canvas.width, canvas.height);

    ctx.globalCompositeOperation = 'source-over';
    let lerpValue = strength / maxStrength;
    let size = radius * 2.5 * lerp(1, 1.75, lerpValue);
    if(stopped) size = radius * 2.5;
    ctx.drawImage(heart, canvas.width/2 - size/2, canvas.height/2 - size/2, size, size);

    requestAnimationFrame(draw);
}

function lerp(start, end, t) {
    t = Math.min(1, Math.max(0, t));
    return start + (end - start) * t;
}

loadNewAudio();