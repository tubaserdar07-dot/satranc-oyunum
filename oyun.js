
const canvas = document.getElementById("chess");
const ctx = canvas.getContext("2d");
const message = document.getElementById("message");

const size = 70;
const symbols = {
  K:"♚", Q:"♛", R:"♜", B:"♝", N:"♞", P:"♟"
};

let board = [];
let whiteTurn = true;
let selected = null;
let mode = 1;
let gameOver = false;

function newGame() {
  const back = ["R","N","B","Q","K","B","N","R"];
  board = Array.from({length:8},()=>Array(8).fill(""));

  for(let c=0;c<8;c++) {
    board[0][c]="s"+back[c];
    board[1][c]="sP";
    board[6][c]="bP";
    board[7][c]="b"+back[c];
  }

  whiteTurn=true;
  selected=null;
  gameOver=false;
  message.textContent="BEYAZIN SIRASI";
  draw();
}

function startGame(m) {
  mode=m;
  document.getElementById("menu").style.display="none";
  canvas.style.display="inline-block";
  newGame();
}

function goMenu() {
  canvas.style.display="none";
  document.getElementById("menu").style.display="block";
  message.textContent="Oyuna hoş geldin!";
}

function draw() {
  ctx.clearRect(0,0,560,560);

  for(let r=0;r<8;r++) {
    for(let c=0;c<8;c++) {
      ctx.fillStyle=(r+c)%2===0?"#eedcb9":"#785037";
      ctx.fillRect(c*size,r*size,size,size);

      if(selected && selected.r===r && selected.c===c) {
        ctx.strokeStyle="#ffd000";
        ctx.lineWidth=4;
        ctx.strokeRect(c*size+2,r*size+2,66,66);
      }

      if(board[r][c]) {
        ctx.font="52px DejaVu Sans, Arial";
        ctx.textAlign="center";
        ctx.textBaseline="middle";
        ctx.fillStyle=board[r][c][0]==="b"?"white":"#111";
        ctx.fillText(symbols[board[r][c][1]],c*size+35,r*size+36);
      }
    }
  }
}

function inside(r,c) {
  return r>=0 && r<8 && c>=0 && c<8;
}

function clearPath(r1,c1,r2,c2) {
  let sr=Math.sign(r2-r1);
  let sc=Math.sign(c2-c1);
  let r=r1+sr,c=c1+sc;

  while(r!==r2 || c!==c2) {
    if(board[r][c]!=="") return false;
    r+=sr;
    c+=sc;
  }
  return true;
}

function basicMove(r1,c1,r2,c2) {
  if(!inside(r2,c2) || (r1===r2 && c1===c2)) return false;

  const p=board[r1][c1];
  const target=board[r2][c2];

  if(!p || (target && target[0]===p[0])) return false;

  let dr=r2-r1,dc=c2-c1;
  let type=p[1];

  if(type==="P") {
    let dir=p[0]==="b"?-1:1;
    let start=p[0]==="b"?6:1;

    if(dc===0 && !target) {
      if(dr===dir) return true;
      if(r1===start && dr===2*dir &&
         !board[r1+dir][c1]) return true;
    }

    return Math.abs(dc)===1 && dr===dir && !!target;
  }

  if(type==="N")
    return (Math.abs(dr)===2 && Math.abs(dc)===1) ||
           (Math.abs(dr)===1 && Math.abs(dc)===2);

  if(type==="K")
    return Math.max(Math.abs(dr),Math.abs(dc))===1;

  if(type==="R" && !(dr===0 || dc===0)) return false;
  if(type==="B" && Math.abs(dr)!==Math.abs(dc)) return false;
  if(type==="Q" && !(dr===0 || dc===0 ||
      Math.abs(dr)===Math.abs(dc))) return false;

  return clearPath(r1,c1,r2,c2);
}

function attacks(r1,c1,r2,c2) {
  const p=board[r1][c1];
  let dr=r2-r1,dc=c2-c1;

  if(p[1]==="P")
    return dr===(p[0]==="b"?-1:1) && Math.abs(dc)===1;

  if(p[1]==="N")
    return (Math.abs(dr)===2 && Math.abs(dc)===1) ||
           (Math.abs(dr)===1 && Math.abs(dc)===2);

  if(p[1]==="K")
    return Math.max(Math.abs(dr),Math.abs(dc))===1;

  if(p[1]==="R" && !(dr===0 || dc===0)) return false;
  if(p[1]==="B" && Math.abs(dr)!==Math.abs(dc)) return false;
  if(p[1]==="Q" && !(dr===0 || dc===0 ||
      Math.abs(dr)===Math.abs(dc))) return false;

  return clearPath(r1,c1,r2,c2);
}

function kingInCheck(white) {
  let king=white?"bK":"sK";
  let kr=-1,kc=-1;

  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++)
      if(board[r][c]===king) {
        kr=r;kc=c;
      }

  if(kr===-1) return true;

  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++)
      if(board[r][c] && (board[r][c][0]==="b")!==white)
        if(attacks(r,c,kr,kc)) return true;

  return false;
}

function legalMove(r1,c1,r2,c2) {
  if(!basicMove(r1,c1,r2,c2)) return false;

  let old=board[r2][c2];
  board[r2][c2]=board[r1][c1];
  board[r1][c1]="";

  let safe=!kingInCheck(whiteTurn);

  board[r1][c1]=board[r2][c2];
  board[r2][c2]=old;

  return safe;
}

function hasLegalMove(white) {
  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++) {
      if(!board[r][c] ||
         (board[r][c][0]==="b")!==white) continue;

      for(let r2=0;r2<8;r2++)
        for(let c2=0;c2<8;c2++)
          if(legalMoveFor(r,c,r2,c2,white)) return true;
    }
  return false;
}

function legalMoveFor(r1,c1,r2,c2,white) {
  if(!basicMove(r1,c1,r2,c2)) return false;

  let old=board[r2][c2];
  let moving=board[r1][c1];

  board[r2][c2]=moving;
  board[r1][c1]="";

  let safe=!kingInCheck(white);

  board[r1][c1]=moving;
  board[r2][c2]=old;

  return safe;
}

function makeMove(r1,c1,r2,c2) {
  let p=board[r1][c1];
  board[r2][c2]=p;
  board[r1][c1]="";

  if(p[1]==="P" && (r2===0 || r2===7))
    board[r2][c2]=p[0]+"Q";

  whiteTurn=!whiteTurn;

  if(!hasLegalMove(whiteTurn)) {
    gameOver=true;
    message.textContent=kingInCheck(whiteTurn)?
      (whiteTurn?"SİYAH KAZANDI - ŞAH MAT!":"BEYAZ KAZANDI - ŞAH MAT!"):
      "PAT!";
  } else {
    message.textContent=kingInCheck(whiteTurn)?"ŞAH!":
      (whiteTurn?"BEYAZIN SIRASI":"SİYAHIN SIRASI");
  }

  draw();

  if(!gameOver && mode===2 && !whiteTurn)
    setTimeout(computerMove,350);
}

function computerMove() {
  if(gameOver) return;

  let moves=[];

  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++)
      if(board[r][c] && board[r][c][0]==="s")
        for(let r2=0;r2<8;r2++)
          for(let c2=0;c2<8;c2++)
            if(legalMoveFor(r,c,r2,c2,false))
              moves.push([r,c,r2,c2]);

  if(moves.length===0) return;

  let captures=moves.filter(m=>board[m[2]][m[3]]!=="");
  let choices=captures.length?captures:moves;
  let m=choices[Math.floor(Math.random()*choices.length)];

  makeMove(...m);
}

canvas.addEventListener("click",e=>{
  if(gameOver) return;

  const rect=canvas.getBoundingClientRect();
  const c=Math.floor((e.clientX-rect.left)*8/rect.width);
  const r=Math.floor((e.clientY-rect.top)*8/rect.height);

  if(!inside(r,c)) return;

  if(!selected) {
    if(board[r][c] &&
       (board[r][c][0]==="b")===whiteTurn) {
      selected={r,c};
    }
  } else {
    if(legalMove(selected.r,selected.c,r,c)) {
      makeMove(selected.r,selected.c,r,c);
      selected=null;
    } else if(board[r][c] &&
       (board[r][c][0]==="b")===whiteTurn) {
      selected={r,c};
    } else {
      selected=null;
    }
  }
  draw();
});

function startGame(m) {
  mode=m;
  document.getElementById("menu").style.display="none";
  canvas.style.display="inline-block";
  newGame();
}
