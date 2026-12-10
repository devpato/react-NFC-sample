import React, { useContext } from 'react';
import './Scanner.css';
import Spinner from '../../spinner.gif';
import { ActionsContext } from '../../contexts/context';

const Scanner = ({ error }) => {
  const { actions, setActions } = useContext(ActionsContext);
  return (
    <div className="scanner">
      <button
        type="button"
        className="scanner-exit"
        aria-label="Close scanner"
        onClick={() => setActions({ ...actions, scan: null })}
      >
        X
      </button>
      <div className="scanner-container">
        {error ? (
          <p className="scanner-text scanner-error" role="alert">{error}</p>
        ) : (
          <>
            <img src={Spinner} alt="" className="scanner-image" />
            <p className="scanner-text">Scanning... hold a tag near your phone.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default Scanner;
