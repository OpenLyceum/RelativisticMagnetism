/**
 * DistanceGraphNode.ts
 *
 * Distance from the wire against time. On the charge's own clock the curve is the
 * same for every observer; on the observer's clock it stretches with the frame
 * slider. Both clocks share one time axis, so the difference is visible.
 */

import { DerivedProperty, Multilink } from "scenerystack/axon";
import { LinePlot } from "scenerystack/bamboo";
import { Range, Vector2 } from "scenerystack/dot";
import { Circle, Node } from "scenerystack/scenery";
import { ChartFrameNode } from "../../common/view/ChartFrameNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import RelativisticMagnetismColors from "../../RelativisticMagnetismColors.js";
import { CHART, PHYSICS, TWO_FRAMES_VIEW as VIEW } from "../../RelativisticMagnetismConstants.js";
import type { GraphClock, TwoFramesModel } from "../model/TwoFramesModel.js";
import { eventAt, type WorldlineEvent } from "../model/trajectory.js";

const toNanoseconds = (metres: number): number => (metres / PHYSICS.C) * 1e9;

/** An event as a graph point: (time in ns, distance in cm). */
const toPoint = (event: WorldlineEvent, clock: GraphClock): Vector2 =>
  new Vector2(toNanoseconds(clock === "charge" ? event.cTau : event.ct), 100 * event.y);

export class DistanceGraphNode extends Node {
  public constructor(model: TwoFramesModel) {
    super({ isDisposable: false });
    const strings = StringManager.getInstance().getTwoFramesStrings();

    const chart = new ChartFrameNode({
      viewWidth: VIEW.GRAPH_WIDTH,
      viewHeight: VIEW.GRAPH_HEIGHT,
      xRange: new Range(0, 1),
      yRange: new Range(0, 1),
      xAxisLabelProperty: new DerivedProperty(
        [model.graphClockProperty, strings.chargeClockAxisStringProperty, strings.observerClockAxisStringProperty],
        (clock, charge, observer) => (clock === "charge" ? charge : observer),
      ),
      yAxisLabelProperty: strings.distanceAxisStringProperty,
    });
    const curve = new LinePlot(chart.chartTransform, [], {
      stroke: RelativisticMagnetismColors.trailColorProperty,
      lineWidth: CHART.CURVE_LINE_WIDTH,
    });
    chart.plotLayer.addChild(curve);
    const marker = new Circle(CHART.MARKER_RADIUS, {
      fill: RelativisticMagnetismColors.accentColorProperty,
      stroke: RelativisticMagnetismColors.textColorProperty,
    });
    chart.overlayLayer.addChild(marker);

    // The axes follow the setup, never the observer.
    model.trajectoryProperty.link((trajectory) => {
      const start = 100 * eventAt(trajectory, 0, 0).y;
      const end = eventAt(trajectory, 1, 0);
      const margin = VIEW.GRAPH_MARGIN_FRACTION * start;
      const isRepelled = trajectory.kappa < 0;
      chart.setRanges(
        new Range(0, toNanoseconds(end.ct)),
        isRepelled
          ? new Range(start - margin, VIEW.GRAPH_HIGH_FRACTION * start)
          : new Range(VIEW.GRAPH_LOW_FRACTION * start, start + margin),
      );
    });
    Multilink.multilink(
      [model.trajectoryProperty, model.graphClockProperty, model.frame.betaProperty],
      (trajectory, clock, frameBeta) => {
        const points: Vector2[] = [];
        for (let i = 0; i <= VIEW.TRAIL_SAMPLES; i++) {
          points.push(toPoint(eventAt(trajectory, i / VIEW.TRAIL_SAMPLES, frameBeta), clock));
        }
        curve.setDataSet(points);
      },
    );
    Multilink.multilink([model.currentEventProperty, model.graphClockProperty], (event, clock) => {
      marker.translation = chart.chartTransform.modelToViewPosition(toPoint(event, clock));
    });
    chart.chartTransform.changedEmitter.addListener(() => {
      marker.translation = chart.chartTransform.modelToViewPosition(
        toPoint(model.currentEventProperty.value, model.graphClockProperty.value),
      );
    });

    this.children = [chart];
  }
}
