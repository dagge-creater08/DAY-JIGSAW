const imageInput =
document.getElementById(
  "imageInput"
);

const taskInput =
document.getElementById(
  "taskInput"
);

const addBtn =
document.getElementById(
  "addBtn"
);

const taskList =
document.getElementById(
  "taskList"
);

const puzzleBoard =
document.getElementById(
  "puzzleBoard"
);


// ===== データ =====
let tasks = [];
let imageUrl = "";
let boardRatio =
"1/1";
let streak =
Number(
  localStorage.getItem(
    "dayJigsawStreak"
  )
) || 0;

// ===== 初期表示 =====
showEmptyBoard();

loadData();
// ===== タスク追加 =====
addBtn.addEventListener(
  "click",
  addTask
);

taskInput.addEventListener(
  "keydown",
  (e)=>{
    if(e.key === "Enter"){
      addTask();
    }
  }
);


// ===== 画像アップ =====
imageInput.addEventListener(
  "change",
  (e)=>{

    const file =
    e.target.files[0];

    if(!file) return;

    imageUrl =
    URL.createObjectURL(
      file
    );

    const img =
    new Image();

    img.onload = ()=>{

      boardRatio =
      `${img.width}/${img.height}`;

      puzzleBoard
      .style.aspectRatio =
      boardRatio;

      updatePuzzle();
      saveData();
 };
    img.src =
    imageUrl;

}
  );
    

// ===== タスク追加関数 =====
function addTask(){

  const text =
  taskInput.value.trim();

  if(!text) return;

  tasks.push({
    text:text,
    done:false
  });

  taskInput.value = "";

  renderTasks();
  updatePuzzle();
  saveData();
}


// ===== タスク表示 =====

function renderTasks(){

  taskList.innerHTML =
  "";

  tasks.forEach(
    (
      task,
      index
    )=>{

      const taskItem =
      document.createElement(
        "div"
      );

      taskItem.className =
      "task-item";


      // ===== HTML =====
      taskItem.innerHTML =
      `
      <div class="task-row">

        <button
          class="move-up"
        >
          ↑
        </button>

        <button
          class="move-down"
        >
          ↓
        </button>

        <label>

          <input
            type="checkbox"
            ${
              task.done
              ? "checked"
              : ""
            }
          >

          <span>
            ${task.text}
          </span>

        </label>

        <button
          class="delete-btn"
        >
          🗑
        </button>

      </div>
      `;


      // ===== checkbox =====
      const checkbox =
      taskItem.querySelector(
        "input"
      );

      checkbox
      .addEventListener(
        "change",
        ()=>{

          tasks[index]
          .done =
          checkbox.checked;

          updatePuzzle();
          saveData();
        }
      );


      // ===== 上移動 =====
      const moveUp =
      taskItem.querySelector(
        ".move-up"
      );

      moveUp
      .addEventListener(
        "click",
        ()=>{

          if(index === 0)
            return;

          [
            tasks[index - 1],
            tasks[index]
          ] =
          [
            tasks[index],
            tasks[index - 1]
          ];

          renderTasks();
          updatePuzzle();
          saveData();
        }
      );


      // ===== 下移動 =====
      const moveDown =
      taskItem.querySelector(
        ".move-down"
      );

      moveDown
      .addEventListener(
        "click",
        ()=>{

          if(
            index ===
            tasks.length - 1
          ) return;

          [
            tasks[index + 1],
            tasks[index]
          ] =
          [
            tasks[index],
            tasks[index + 1]
          ];

          renderTasks();
          updatePuzzle();
          saveData();
        }
      );


      // ===== 削除 =====
      const deleteBtn =
      taskItem.querySelector(
        ".delete-btn"
      );

      deleteBtn
      .addEventListener(
        "click",
        ()=>{

          tasks.splice(
            index,
            1
          );

          renderTasks();
          updatePuzzle();
          saveData();
        }
      );


      taskList.appendChild(
        taskItem
      );
    }
  );
}

// ===== パズル更新 =====
function updatePuzzle(){

  if(
    !imageUrl ||
    tasks.length === 0
  ){
    showEmptyBoard();
    return;
  }

  puzzleBoard.innerHTML =
  "";
puzzleBoard.style
.aspectRatio =
boardRatio;
  // 背景画像
  puzzleBoard.style
  .backgroundImage =
  `url(${imageUrl})`;

  puzzleBoard.style
  .backgroundSize =
  "100% 100%";

  puzzleBoard.style
  .backgroundPosition =
  "center";

  puzzleBoard.style
  .backgroundRepeat =
  "no-repeat";


  // 画像サイズに合わせる
 

    const totalPieces =
    tasks.length;

    const completedCount =
    tasks.filter(
      task => task.done
    ).length;

    const progress =
    completedCount /
    totalPieces;
  
  const percent =
Math.floor(
  progress * 100
);

document
.getElementById(
  "progressBar"
)
.style.width =
`${percent}%`;

document
.getElementById(
  "progressText"
)
.innerText =
`${percent}% 完了`;


    // グリッド
    const cols =
    Math.ceil(
      Math.sqrt(
        totalPieces
      )
    );

    const rows =
    Math.ceil(
      totalPieces /
      cols
    );


    // 未完成ピース
    for(
      let i = completedCount;
      i < totalPieces;
      i++
    ){

      const cover =
      document.createElement(
        "div"
      );

      cover.className =
      "missing";

      cover.style.position =
      "absolute";

      cover.style.width =
      `${100 / cols}%`;

      cover.style.height =
      `${100 / rows}%`;

      const x =
      i % cols;

      const y =
      Math.floor(
        i / cols
      );

      cover.style.left =
      `${x * 100 / cols}%`;

      cover.style.top =
      `${y * 100 / rows}%`;

      puzzleBoard.appendChild(
        cover
      );
    }


    // ===== 全体ぼかし =====
    const blurLayer =
    document.createElement(
      "div"
    );

    blurLayer.className =
    "blur-layer";

    const blurValue =
    18 - (
      progress * 18
    );

    blurLayer.style
    .backdropFilter =
    `blur(${blurValue}px)`;

    puzzleBoard
    .appendChild(
      blurLayer
    );


    // ===== 完成演出 =====
    if(progress === 1){

     const doneToday =
localStorage.getItem(
  "doneToday"
);

const today =
new Date()
.toDateString();

if(doneToday !== today){

  streak++;

  localStorage.setItem(
    "dayJigsawStreak",
    streak
  );

  localStorage.setItem(
    "doneToday",
    today
  );
}

document
.getElementById(
  "streak"
)
.innerText =
`🔥 ${streak} DAY STREAK`;
      
      puzzleBoard.animate(
        [
          {
            transform:
            "scale(1)"
          },
          {
            transform:
            "scale(1.03)"
          },
          {
            transform:
            "scale(1)"
          }
        ],
        {
          duration:600
        }
      );
    }
  };

  
// ===== 空画面 =====
function showEmptyBoard(){

  puzzleBoard.innerHTML =
  `
  <div class="empty">
    🧩<br><br>
    画像とタスクを追加すると<br>
    DAY JIGSAW が始まります
  </div>
  `;
}
function createPieces(){

  const totalPieces =
  tasks.length;

  const completedCount =
  tasks.filter(
    task => task.done
  ).length;

  const cols =
  Math.ceil(
    Math.sqrt(
      totalPieces
    )
  );

  const rows =
  Math.ceil(
    totalPieces /
    cols
  );

  for(
    let i = 0;
    i < totalPieces;
    i++
  ){

    if(i < completedCount){
      continue;
    }

    const cover =
    document.createElement(
      "div"
    );

    cover.className =
    "missing";

    cover.style.position =
    "absolute";

    cover.style.width =
    `${100 / cols}%`;

    cover.style.height =
    `${100 / rows}%`;

    const x =
    i % cols;

    const y =
    Math.floor(
      i / cols
    );

    cover.style.left =
    `${x * 100 / cols}%`;

    cover.style.top =
    `${y * 100 / rows}%`;

    puzzleBoard
    .appendChild(
      cover
    );
  }
}
      
function saveData(){

  localStorage.setItem(
    "dayJigsawTasks",
    JSON.stringify(
      tasks
    )
  );

  localStorage.setItem(
    "dayJigsawImage",
    imageUrl
  );

  localStorage.setItem(
    "dayJigsawRatio",
    boardRatio
  );

  localStorage.setItem(
  "dayJigsawDate",
  new Date()
  .toDateString()
);
  }
function loadData(){

  // ===== 日付確認 =====
  const savedDate =
  localStorage.getItem(
    "dayJigsawDate"
  );

  const today =
  new Date()
  .toDateString();


  // 日付違ったらリセット
  if(
    savedDate &&
    savedDate !== today
  ){

    localStorage.clear();

    tasks = [];
    imageUrl = "";
    boardRatio =
    "1/1";

    showEmptyBoard();

    return;
  }


  // ===== 保存データ取得 =====
  const savedTasks =
  localStorage.getItem(
    "dayJigsawTasks"
  );

  const savedImage =
  localStorage.getItem(
    "dayJigsawImage"
  );

  const savedRatio =
  localStorage.getItem(
    "dayJigsawRatio"
  );


  // ===== タスク復元 =====
  if(savedTasks){

    tasks =
    JSON.parse(
      savedTasks
    );

    renderTasks();
  }


  // ===== 画像復元 =====
  if(savedImage){

    imageUrl =
    savedImage;

    boardRatio =
    savedRatio ||
    "1/1";

    puzzleBoard
    .style.aspectRatio =
    boardRatio;

    updatePuzzle();
  }
}
 