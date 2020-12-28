import React, { useContext } from "react";
import { useTranslation } from "react-i18next";
import { ChartComponent } from "../components/ChartComponent/ChartComponent";
import { context, Context } from "../context/Context";
import { CardStructure } from "../entities/API";
import { WORD_CATEGORIES } from '../utils/Constants';

interface ChartSettings {
  readonly showLegends?: boolean; // default is true
  readonly showBullets?: boolean;
  readonly locale?: string;
}

export const Stats: React.FC = () => {
  
  const appContext: Context = useContext(context);

  return (
    <div className="stats-wrapper">
      {appContext.state.cardData && appContext.state.userInfo && (
        appContext.state.userInfo.premium ?
                <ChartComponent
                    className="test"
                    cards={appContext.state.cardData.filter((dataPoint: CardStructure) => {
                      return dataPoint.favorites !== 0;
                    })}
                    categories={WORD_CATEGORIES}
                    chartId="chart-id-1"
              /> :
              <ChartComponent
                    className="test"
                    cards={appContext.state.cardData.filter((dataPoint: CardStructure) => {
                      return dataPoint.favorites !== 0 && !dataPoint.premium;
                    })}
                    categories={WORD_CATEGORIES}
                    chartId="chart-id-1"
              />
      )}
    </div>
  );
};

export default Stats;
