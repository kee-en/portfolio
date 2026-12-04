import React, { Component, useEffect, useMemo, useState } from "react";
import Switch from "react-switch";

function Typewriter({ steps, loop = 1, wrapper: Wrapper = "span", className }) {
  const messages = useMemo(
    () => (steps || []).filter(step => typeof step === "string" && step.length > 0),
    [steps]
  );
  const pause = Number((steps || []).find(step => typeof step === "number")) || 1000;
  const [messageIndex, setMessageIndex] = useState(0);
  const [characterIndex, setCharacterIndex] = useState(0);
  const [completedLoops, setCompletedLoops] = useState(0);

  useEffect(() => {
    if (!messages.length) return undefined;

    const message = messages[messageIndex];
    if (characterIndex < message.length) {
      const timer = setTimeout(
        () => setCharacterIndex(index => index + 1),
        45
      );
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      const isLastMessage = messageIndex === messages.length - 1;

      if (isLastMessage && loop !== Infinity && completedLoops >= loop - 1) {
        return;
      }

      if (isLastMessage) {
        setCompletedLoops(value => value + 1);
      }
      setCharacterIndex(0);
      setMessageIndex(index => (index + 1) % messages.length);
    }, pause);

    return () => clearTimeout(timer);
  }, [characterIndex, completedLoops, loop, messageIndex, messages, pause]);

  return (
    <Wrapper className={className}>
      {messages.length ? messages[messageIndex].slice(0, characterIndex) : ""}
    </Wrapper>
  );
}

class Header extends Component {
  titles = [];

  constructor() {
    super();
    this.state = { checked: false };
    this.onThemeSwitchChange = this.onThemeSwitchChange.bind(this);
  }

  onThemeSwitchChange(checked) {
    this.setState({ checked });
    this.setTheme();
  }

  setTheme() {
    var dataThemeAttribute = "data-theme";
    var body = document.body;
    var newTheme =
      body.getAttribute(dataThemeAttribute) === "dark" ? "light" : "dark";
    body.setAttribute(dataThemeAttribute, newTheme);
  }

  render() {
    if (this.props.sharedData) {
      var name = this.props.sharedData.name;
      this.titles = this.props.sharedData.titles.map(x => [ x.toUpperCase(), 1500 ] ).flat();
    }

    return (
      <header id="home" style={{ height: window.innerHeight - 90, display: 'block' }}>
        <div className="row aligner" style={{height: '100%'}}>
          <div className="col-md-12">
            <div>
              <span className="iconify header-icon" data-icon="la:laptop-code" data-inline="false"></span>
              <br/>
              <h1 className="mb-0">
                <Typewriter steps={[name]} wrapper="p" />
              </h1>
              <div className="title-container">
                <Typewriter className="title-styles" steps={this.titles} loop={50} />
              </div>
              <Switch
                checked={this.state.checked}
                onChange={this.onThemeSwitchChange}
                offColor="#baaa80"
                onColor="#353535"
                className="react-switch mx-auto"
                width={90}
                height={40}
                uncheckedIcon={
                  <span
                    className="iconify"
                    data-icon="twemoji:owl"
                    data-inline="false"
                    style={{
                      display: "block",
                      height: "100%",
                      fontSize: 25,
                      textAlign: "end",
                      marginLeft: "20px",
                      color: "#353239",
                    }}
                  ></span>
                }
                checkedIcon={
                  <span
                    className="iconify"
                    data-icon="noto-v1:sun-with-face"
                    data-inline="false"
                    style={{
                      display: "block",
                      height: "100%",
                      fontSize: 25,
                      textAlign: "end",
                      marginLeft: "10px",
                      color: "#353239",
                    }}
                  ></span>
                }
                id="icon-switch"
              />
            </div>
          </div>
        </div>
      </header>
    );
  }
}

export default Header;
