import PropTypes from 'prop-types';
import styled from 'styled-components';
import Chess from '../components/Chess';

const InformationContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  border-radius: 12px;
  background: #FFFFFF;
  .information__chess {
    width: 48px;
  }
  & > *:not(:first-child) {
    margin-left: 20px;
  }
`;

const Text = styled.div`
  font-family: 'Noto Sans TC', sans-serif;
  font-weight: 700;
  font-size: 32px;
  white-space: nowrap;
`;

const Information = ({ currentPlayerId, winnerId, isGameEndedInTie }) => {

    const makeContent = () => {
        const hasWinner = winnerId !== 0;
        
        if(!hasWinner){
            if(isGameEndedInTie){
                return <Text>TIE</Text>
            }
            return(
                <>
                    <Chess playerId={currentPlayerId} className="information__chess" />
                    <Text> TURN</Text>
                </>
            );
        }

        return(
                <>
                    <Chess playerId={winnerId} className="information__chess" />
                    <Text> WIN!</Text>
                </>
        );
    }

    return(
        <InformationContainer>
            {makeContent()}
        </InformationContainer>
    );
};

Information.propTypes = {
  currentPlayerId: PropTypes.number,
  winnerId: PropTypes.number,
  isGameEndedInTie: PropTypes.bool
};

export default Information;