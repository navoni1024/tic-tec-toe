import styled from "styled-components";
import Information from "./components/Information";
import Square from "./components/Squares";
import RestartButton from "./components/RestartButton"
import SwitchMode from "./components/SwitchMode";
import { useEffect, useState } from "react";

const TicTacToeGame = styled.div`

  /*
  *{
    border: 1px solid black;
    padding: 4px;
  }
  */

  display: flex;
  justify-content: center;
  background: ${(props) => props.theme.background};
  padding: 20px;
  min-height: 100vh;
  box-sizing: border-box;

  .container {
    /* 讓置中容器中的元件垂直排列 */
    display: flex;
    flex-direction: column;
    & > *:not(:first-of-type) {
      margin-top: 20px; // 給元件之間一點間距
    }
  }
  .actions {
    & > *:not(:first-of-type) {
      margin-top: 20px; // 給元件之間一點間距
    }
  }
`;

const PLAYERS = [1, -1];
const defaultUsersSteps = {
    [1]: [],
    [-1]: []
};

const WINNER_STEPS_LIST = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],

  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],

  [2, 4, 6],

  [0, 4, 8]
];

const getJudgment = (playersStepsMap) => {
  const playerId = Object.keys(playersStepsMap).map((playerId) => Number(playerId));
  let lastStepsToWin = {...defaultUsersSteps}
  let winnerId = 0;
  let winnerStepsList = [];
  
  playerId.forEach((playerId) => {
    const userSteps = playersStepsMap[playerId];
    const remainingStepsList = WINNER_STEPS_LIST.map((steps) => (
      steps.filter((step) => userSteps.indexOf(step) === -1)
    ))

    const foundWinner = remainingStepsList.filter((steps, index) => {
      if(steps.length === 1){
        lastStepsToWin[playerId]=[
          ...lastStepsToWin[playerId],
          ...steps,
        ];
      }

      if(steps.length === 0){
        winnerStepsList = [
          ...winnerStepsList,
          WINNER_STEPS_LIST[index]
        ];
        return true;
      }
      return false;
    }).length > 0;

    if (foundWinner) {
      winnerId = playerId;
    }
  });
  return{
    winnerId,
    winnerStepsList,
    lastStepsToWin
  };

};

const getRandomInt = (max) => Math.floor(Math.random() * max);

const TicTacToe = () => {
    const [currentPlayerId, setCurrentPlayerId] = useState(PLAYERS[0]);
    const [playersStepsMap, setPlayersStepsMap] = useState(defaultUsersSteps)
    const [isSinglePlay, setIsSinglePlay] = useState(false)
    const [judgmentInfo, setJudgmentInfo] = useState({
        winnerId: 0,
        winnerStepsList: [],
        lastStepsToWin: {}
    });

    const {winnerId} = judgmentInfo; 
    const hasWinner = winnerId !== 0;
    const isGameEndedInTie = PLAYERS
                                .flatMap((playerId) => playersStepsMap[playerId])
                                .length === 9;

    const handleResetAllState = () => {
      setCurrentPlayerId(PLAYERS[0]);
      setPlayersStepsMap(defaultUsersSteps);
      setJudgmentInfo({
        winnerId: 0,
        winnerStepsList: [],
      });
    };   
    
    const [isLoading, setIsLoading] = useState(false);

    const handleClickSquare = (squareId) => {
      if(isLoading){
          return;
      }

      const isSquareEnable = playersStepsMap[PLAYERS[0]].indexOf(squareId) === -1 &&
                            playersStepsMap[PLAYERS[1]].indexOf(squareId) === -1
      
      if (isSquareEnable && !hasWinner){
        const nextPlayersStepsMap = {
          ...playersStepsMap,
          [currentPlayerId]: [...playersStepsMap[currentPlayerId], squareId]
        };
        setPlayersStepsMap(nextPlayersStepsMap);
        setJudgmentInfo(getJudgment(nextPlayersStepsMap));
        setCurrentPlayerId((prev) => -1 * prev);
      }
    };

    const getIsBlockEnable = (blockId) =>{
      const allDisabledBlockIds = PLAYERS.flatMap((playerId) => playersStepsMap[playerId]);
      const isBlockEnable = allDisabledBlockIds.indexOf(blockId) === -1;
      return isBlockEnable;
    }

    const selectBlockId = ({ lastStepsToWin, getIsBlockEnable }) => {
      const attackList = lastStepsToWin[-1];
      const protectList = lastStepsToWin[1];
      const stepsToAttack = attackList.filter((blockId) => getIsBlockEnable(blockId));
      const stepsToProtect = protectList.filter((blockId) => getIsBlockEnable(blockId));

      if (stepsToAttack.length > 0){
        return stepsToAttack[0];
      }
      
      let blockId = 4;
      
      while(!getIsBlockEnable(blockId)){
        blockId = getRandomInt(9);
      }

      return blockId;
    };

    useEffect(() => {
      const { winnerId, lastStepsToWin } = judgmentInfo;

      if (isSinglePlay && currentPlayerId === -1 && !isGameEndedInTie){
        setIsLoading(true);
        const blockId = selectBlockId({
          lastStepsToWin,
          getIsBlockEnable
        });
        setTimeout(() => {
          setIsLoading(false);
          handleClickSquare(blockId);
        }, 1000);
      }
    }, [currentPlayerId, isSinglePlay]);


    const { winnerStepsList } = judgmentInfo;
    const winnerSteps = winnerStepsList.flatMap((steps) => steps);

    const handleSwitchPlayMode = () => {
      setIsSinglePlay((prev) => !prev);
    };


    return (
        <TicTacToeGame className="background">
            <div className="container">
                <Information
                  currentPlayerId={currentPlayerId}
                  winnerId={winnerId}
                  isGameEndedInTie={isGameEndedInTie}
                />
                <Square
                  playersStepsMap={playersStepsMap}
                  winnerSteps={winnerSteps}
                  handleClickSquare={handleClickSquare}
                />
                <div className="actions">
                  <RestartButton 
                    onClick={handleResetAllState}
                  />
                  <SwitchMode 
                    isActive={isSinglePlay}
                    onClick={handleSwitchPlayMode}
                  />
                </div>
            </div>
        </TicTacToeGame>
    );
};

export default TicTacToe;