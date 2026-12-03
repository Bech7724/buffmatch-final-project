import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import BuffMatch from "../app/BuffMatch";
import ChoiceGroup from "../app/ChoiceGroup";
import ClubCard from "../app/ClubCard";
import clubs from "../organization-data/campus-organizations.json";

// Card content is rendered by a stable component, not recreated in BuffMatch's render.
test("club card exposes an accessible saved state and official link", () => {
  const club = clubs[0];
  const html = renderToStaticMarkup(
    <ClubCard club={club} saved onOpen={() => {}} onSave={() => {}} />,
  );
  assert.match(html, /aria-pressed="true"/);
  assert.match(html, /Remove [^"<]+/);
  assert.match(html, /Official listing for/);
});

test("landing page communicates purpose and offers quiz and browse actions", () => {
  const html = renderToStaticMarkup(<BuffMatch clubs={[]} />);
  assert.match(html, /Find your people/);
  assert.match(html, /Find my clubs/i);
  assert.match(html, /Explore clubs/i);
  assert.match(html, /student-created/i);
});

test("choice groups can explain stored option values with clearer labels", () => {
  const html = renderToStaticMarkup(
    <ChoiceGroup
      label="Preferred time commitment"
      options={["low", "flexible"]}
      optionLabels={{
        low: "Low — occasional or lighter involvement",
        flexible: "Flexible — any level works",
      }}
      selected={[]}
      onToggle={() => {}}
    />,
  );
  assert.match(html, /Low — occasional or lighter involvement/);
  assert.match(html, /Flexible — any level works/);
});
