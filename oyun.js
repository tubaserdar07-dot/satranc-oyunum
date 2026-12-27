
const symbols = {
  K: "♔", Q: "♕", R: "♖",
  B: "♗", N: "♘", P: "♙"
};

let board = [];
let whiteTurn = true;
let selected = null;
let mode = 1;
let gameOver = false;

function newBoard() {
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
}

function startGame(m) {
  mode=m;
  newBoard();
  document.getElementById("menu").style.display="none";
  document.getElementById("game").style.display="block";
  render();
}

function goMenu() {
  document.getElementById("game").style.display="none";
  document.getElementById("menu").style.display="block";
}

function isWhite(p) { return p[0]==="b"; }

function copyBoard(b) { return b.map(row=>[...row]); }

function inside(r,c) { return r>=0&&r<8&&c>=0&&c<8; }

function clearPath(b,r1,c1,r2,c2) {
  let sr=Math.sign(r2-r1), sc=Math.sign(c2-c1);
  let r=r1+sr,c=c1+sc;

  while(r!==r2||c!==c2) {
    if(b[r][c]!=="") return false;
    r+=sr;c+=sc;
  }
  return true;
}

function attacksSquare(b,r1,c1,r2,c2) {
  const p=b[r1][c1], type=p[1];
  const dr=r2-r1,dc=c2-c1;

  if(type==="P") return dr===(isWhite(p)?-1:1)&&Math.abs(dc)===1;
  if(type==="N") return (Math.abs(dr)===2&&Math.abs(dc)===1)||(Math.abs(dr)===1&&Math.abs(dc)===2);
  if(type==="K") return Math.max(Math.abs(dr),Math.abs(dc))===1;
  if(type==="R"&&!(dr===0||dc===0)) return false;
  if(type==="B"&&Math.abs(dr)!==Math.abs(dc)) return false;
  if(type==="Q"&&!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))) return false;

  return clearPath(b,r1,c1,r2,c2);
}

function kingInCheck(b,white) {
  const king=white?"bK":"sK";
  let kr=-1,kc=-1;

  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++)
      if(b[r][c]===king) {kr=r;kc=c;}

  if(kr===-1) return true;

  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++) {
      const p=b[r][c];
      if(p!==""&&isWhite(p)!==white&&attacksSquare(b,r,c,kr,kc)) return true;
    }

  return false;
}

function basicMove(b,r1,c1,r2,c2) {
  if(!inside(r2,c2)||r1===r2&&c1===c2) return false;

  const p=b[r1][c1],target=b[r2][c2];
  if(!p||(target&&isWhite(p)===isWhite(target))) return false;
  if(target==="bK"||target==="sK") return false;

  const dr=r2-r1,dc=c2-c1,type=p[1];

  if(type==="P") {
    const dir=isWhite(p)?-1:1,start=isWhite(p)?6:1;

    if(dc===0&&target==="") {
      if(dr===dir) return true;
      if(r1===start&&dr===2*dir&&b[r1+dir][c1]==="") return true;
    }

    return Math.abs(dc)===1&&dr===dir&&target!=="";
  }

  if(type==="N") return (Math.abs(dr)===2&&Math.abs(dc)===1)||(Math.abs(dr)===1&&Math.abs(dc)===2);
  if(type==="K") return Math.max(Math.abs(dr),Math.abs(dc))===1;
  if(type==="R"&&!(dr===0||dc===0)) return false;
  if(type==="B"&&Math.abs(dr)!==Math.abs(dc)) return false;
  if(type==="Q"&&!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))) return false;

  return clearPath(b,r1,c1,r2,c2);
}

function legalMove(b,r1,c1,r2,c2,white) {
  if(!basicMove(b,r1,c1,r2,c2)) return false;
  const test=copyBoard(b);
  test[r2][c2]=test[r1][c1];
  test[r1][c1]="";
  return !kingInCheck(test,white);
}

function legalMoves(b,r,c,white) {
  const moves=[];
  for(let r2=0;r2<8;r2++)
    for(let c2=0;c2<8;c2++)
      if(legalMove(b,r,c,r2,c2,white)) moves.push([r2,c2]);
  return moves;
}

function allLegalMoves(b,white) {
  const moves=[];
  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++) {
      const p=b[r][c];
      if(!p||isWhite(p)!==white) continue;
      for(const [r2,c2] of legalMoves(b,r,c,white))
        moves.push([r,c,r2,c2]);
    }
  return moves;
}

function updateStatus() {
  if(gameOver) return;
  const status=document.getElementById("status");
  status.textContent=kingInCheck(board,whiteTurn)
    ?(whiteTurn?"BEYAZ ŞAH ALTINDA!":"SİYAH ŞAH ALTINDA!")
    :(whiteTurn?"BEYAZIN SIRASI":"SİYAHIN SIRASI");
}

function render() {
  const element=document.getElementById("board");
  element.innerHTML="";

  const possible=selected?legalMoves(board,selected.r,selected.c,whiteTurn):[];

  for(let r=0;r<8;r++)
    for(let c=0;c<8;c++) {
      const square=document.createElement("button");
      square.className="square "+((r+c)%2===0?"light":"dark");

      if(selected&&selected.r===r&&selected.c===c)
        square.classList.add("selected");

      if(possible.some(([mr,mc])=>mr===r&&mc===c))
        square.classList.add(board[r][c]?"capture":"move");

      const p=board[r][c];

      if(p) {
        const piece=document.createElement("span");
        piece.className="piece "+(isWhite(p)?"white-piece":"black-piece");
        piece.textContent=symbols[p[1]];
        square.appendChild(piece);
      }

      square.addEventListener("click",()=>handleClick(r,c));
      element.appendChild(square);
    }

  updateStatus();
}

function handleClick(r,c) {
  if(gameOver||(mode===2&&!whiteTurn)) return;

  const p=board[r][c];

  if(!selected) {
    if(p&&isWhite(p)===whiteTurn) selected={r,c};
    render();
    return;
  }

  const {r:r1,c:c1}=selected;

  if(legalMove(board,r1,c1,r,c,whiteTurn)) {
    makeMove(r1,c1,r,c);
  } else if(p&&isWhite(p)===whiteTurn) {
    selected={r,c};
    render();
  } else {
    selected=null;
    render();
  }
}

function makeMove(r1,c1,r2,c2) {
  const moving=board[r1][c1];
  board[r2][c2]=moving;
  board[r1][c1]="";

  if(moving[1]==="P"&&(r2===0||r2===7))
    board[r2][c2]=moving[0]+"Q";

  whiteTurn=!whiteTurn;
  selected=null;
  checkGameEnd();
  render();

  if(!gameOver&&mode===2&&!whiteTurn)
    setTimeout(computerMove,450);
}

function checkGameEnd() {
  const moves=allLegalMoves(board,whiteTurn);
  const check=kingInCheck(board,whiteTurn);

  if(moves.length===0) {
    gameOver=true;
    document.getElementById("status").textContent=check
      ?(whiteTurn?"ŞAH MAT! SİYAH KAZANDI!":"ŞAH MAT! BEYAZ KAZANDI!")
      :"PAT! OYUN BERABERE.";
  }
}

function computerMove() {
  if(gameOver||whiteTurn||mode!==2) return;

  const moves=allLegalMoves(board,false);
  if(moves.length===0) {checkGameEnd();render();return;}

  const captures=moves.filter(([r1,c1,r2,c2])=>board[r2][c2]!=="");
  const choices=captures.length?captures:moves;
  const move=choices[Math.floor(Math.random()*choices.length)];

  makeMove(...move);
}
