import React, {
    useContext, useEffect, useRef, useState,
} from 'react';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { CardStructure } from '../../entities/API';
import { context, Context } from '../../context/Context';
import { mapLangInputtoWordAndDefinition } from '../../utils/Utils';

// as by default columns of the same series are of the same color, we add adapter which takes colors from chart.colors color set

interface ChartComponentProps {
  readonly className?: string;
  readonly chartId: string;
  readonly categories: Object[];
  readonly cards: CardStructure[];
  readonly showCursorAt?: number | undefined; // The position (timestamp) on the X axis where we want to show a cursor
  readonly showLegends?: boolean;
  readonly locale?: string;
  readonly showBullets?: boolean;

  readonly onChartZoomAndPan?: (startTS: number, endTS: number)=> void;
  readonly onChartClick?: (timestamp: number)=> void;
}

export const ChartComponent: React.FC<ChartComponentProps> = (
    props: ChartComponentProps,
) => {
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const chartRef = useRef<am4charts.XYChart>();

    // This useEffect is used for cleaning up Chart when component unmounted
    useEffect(() => {
    // Return cleanup function
        return () => {
            const chart = chartRef.current as am4charts.XYChart;
            if (chart && !chart.isDisposed()) {
                // unsubscribe to data axis's events
                const dateAxis = chart.xAxes.values[0] as am4charts.DateAxis;
                dateAxis.events.off('selectionextremeschanged');
                chart.events.off('ready');
                chart.plotContainer.events.off('hit');

                // dispose chart
                chart.dispose();
                chartRef.current = undefined;
            }
        };
    }, []);

    const setChartDataWithRange = (
        chart: am4charts.XYChart,
        upperBound: number,
    ) => {
        if (props.cards.length > upperBound) {
            chart.data = props.cards
                .slice(0, upperBound)
                .map((dataPoint: CardStructure) => {
                    return {
                        favorites: dataPoint.favorites,
                        wordName : mapLangInputtoWordAndDefinition(
                            appContext.state.currentLanguage.code,
                            dataPoint,
                        ).word,
                    };
                });
        } else {
            chart.data = props.cards.map((dataPoint: CardStructure) => {
                return {
                    favorites: dataPoint.favorites,
                    wordName : mapLangInputtoWordAndDefinition(
                        appContext.state.currentLanguage.code,
                        dataPoint,
                    ).word,
                };
            });
        }
    };

    useEffect(() => {
        let chart = chartRef.current as am4charts.XYChart;
        am4core.useTheme(am4themes_animated);

        chart = am4core.create(props.chartId, am4charts.XYChart);
        chart.padding(40, 40, 40, 40);

        const categoryAxis = chart.yAxes.push(new am4charts.CategoryAxis());
        categoryAxis.renderer.grid.template.location = 0;
        categoryAxis.dataFields.category = 'wordName';
        categoryAxis.renderer.minGridDistance = 1;
        categoryAxis.renderer.inversed = true;
        categoryAxis.renderer.grid.template.disabled = true;
        categoryAxis.renderer.labels.template.fontFamily = 'Electrolize';

        const valueAxis = chart.xAxes.push(new am4charts.ValueAxis());
        valueAxis.renderer.labels.template.fontFamily = 'Electrolize';
        valueAxis.min = 0;

        const series = chart.series.push(new am4charts.ColumnSeries());
        series.dataFields.categoryY = 'wordName';
        series.dataFields.valueX = 'favorites';
        series.tooltipText = '{valueX.value}';
        series.columns.template.strokeOpacity = 0;
        series.columns.template.column.cornerRadiusBottomRight = 5;
        series.columns.template.column.cornerRadiusTopRight = 5;

        const labelBullet = series.bullets.push(new am4charts.LabelBullet());
        labelBullet.label.horizontalCenter = 'left';
        labelBullet.label.dx = 10;
        labelBullet.label.text = "{values.valueX.workingValue.formatNumber('#.')}";
        labelBullet.label.fontFamily = 'Electrolize';
        labelBullet.locationX = 1;

        series.columns.template.adapter.add('fill', (fill, target) => {
            if (target.dataItem) {
                return chart.colors.getIndex(target.dataItem.index);
            }
        });

        categoryAxis.sortBySeries = series;
        props.cards.sort((a: CardStructure, b: CardStructure) => {
            return a.favorites > b.favorites ? -1 : b.favorites > a.favorites ? 1 : 0;
        });
        setChartDataWithRange(chart, 10);

        const legendData: any = [];
        props.categories.forEach((category: any, index: any) => {
            legendData.push({
                name    : trans(category.key),
                fill    : chart.colors.getIndex(Number(index + 2)),
                category: category.attribute,
            });
        });

        legendData.unshift({
            name    : trans('stats.top_25'),
            fill    : chart.colors.getIndex(Number(0)),
            category: '25',
        });
        legendData.unshift({
            name    : trans('stats.top_10'),
            fill    : chart.colors.getIndex(Number(1)),
            category: '10',
        });

        const legend = new am4charts.Legend();
        legend.itemContainers.template.togglable = false;
        legend.position = 'right';
        legend.scrollable = true;
        legend.valign = 'top';
        chart.legend = legend;
        legend.data = legendData;
        legend.fontFamily = 'Electrolize';

        legend.itemContainers.template.events.on('hit', (event) => {
            chart.appear();
            const { target } = event;
            target.isActive = false;
            if (target.dataItem) {
                const { dataContext } = target.dataItem;
                const { category } = dataContext as any;
                if (category === '10') {
                    setChartDataWithRange(chart, 10);
                } else if (category === '25') {
                    setChartDataWithRange(chart, 25);
                } else {
                    const filtered = props.cards.filter((dataPoint: CardStructure) => {
                        return dataPoint.classification === category;
                    });

                    chart.data = filtered.map((dataPoint: CardStructure) => {
                        return {
                            favorites: dataPoint.favorites,
                            wordName : mapLangInputtoWordAndDefinition(
                                appContext.state.currentLanguage.code,
                                dataPoint,
                            ).word,
                        };
                    });
                }
            }
        });

        if (chart.svgContainer) {
            chart.svgContainer.htmlElement.style.height = '90vh';
            chart.svgContainer.htmlElement.style.width = '100vw';
            chart.svgContainer.htmlElement.style.textAlign = 'center';
        }

        chart.responsive.enabled = true;
        chart.responsive.rules.push({
            relevant: (target: any) => {
                legend.contentAlign = 'center';
                if (target.pixelHeight <= 570) {
                    legend.position = 'bottom';
                    legend.valign = 'bottom';
                    if (chart.svgContainer) {
                        chart.svgContainer.htmlElement.style.height = '130vh';
                    }
                    return true;
                }
                if (target.pixelWidth <= 500) {
                    legend.position = 'bottom';
                    legend.valign = 'bottom';
                    if (chart.svgContainer) {
                        chart.svgContainer.htmlElement.style.height = '130vh';
                    }
                    return true;
                }
                return false;
            },
            state: (target: any, stateId: any) => {
            // Code that creates a new SpriteState object to be
            // applied to target if Rule is "relevant"
                if (target instanceof am4charts.Chart) {
                    const state = target.states.create(stateId);
                    state.properties.paddingTop = 0;
                    state.properties.paddingRight = 15;
                    state.properties.paddingBottom = 5;
                    state.properties.paddingLeft = 15;
                    return state;
                }
            },
        });

    }, [props.cards]);

    return <div id={props.chartId} className={clsx(props.className)} />;
};

export default ChartComponent;
