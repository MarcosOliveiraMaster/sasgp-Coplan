import styled from 'styled-components';

export const CardFilter = styled.div`
  --bs-card-spacer-y: 1.5rem;
  --bs-card-spacer-x: 1.5rem;
  --bs-card-title-spacer-y: 0.5rem;
  --bs-card-border-width: 0;
  --bs-card-border-color: rgba(0, 0, 0, 0.125);
  --bs-card-border-radius: 0.5rem;
  --bs-card-box-shadow: 0 10px 30px 0 rgba(53, 74, 19, 0.05);
  --bs-card-inner-border-radius: 0.5rem;
  --bs-card-cap-padding-y: 1.5rem;
  --bs-card-cap-padding-x: 1.5rem;
  --bs-card-cap-bg: #ffffff;
  --bs-card-cap-color: ;
  --bs-card-height: ;
  --bs-card-color: ;
  --bs-card-bg: #ffffff;
  --bs-card-img-overlay-padding: 1rem;
  --bs-card-group-margin: 1rem;

  position: relative;
  display: flex;

  min-width: 0;
  margin-bottom: 2rem;
  flex-direction: column;
  word-wrap: break-word;

  background-color: var(--bs-card-bg);
  background-clip: border-box;

  box-shadow: 0 10px 30px 0 rgba(53, 74, 19, 0.05);

  border: var(--bs-card-border-width) solid var(--bs-card-border-color);
  border-radius: var(--bs-card-border-radius);

  width: ${(props) => (props.click ? '400px' : '280px')};
  height: ${(props) => (props.click ? '200px' : '80px')};

  transition: all 0.5s cubic-bezier(0.075, 0.82, 0.165, 1);
`;
