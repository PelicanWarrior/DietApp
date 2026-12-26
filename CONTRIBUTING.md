# Contributing to Diet & Health Tracker

Thank you for your interest in contributing! We welcome contributions from everyone. Here's how you can help:

## 🐛 Reporting Bugs

Found a bug? Please report it by opening an issue with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Your environment (device, browser, OS)

## 🎯 Feature Requests

Have an idea? Open an issue with:
- Clear description of the feature
- Why you think it would be useful
- Suggested implementation (if you have ideas)

## 🛠️ Development Setup

### Fork & Clone
```bash
git clone https://github.com/yourusername/diet-health-tracker.git
cd diet-health-tracker
npm install
```

### Create a Branch
```bash
git checkout -b feature/your-feature-name
```

### Development Workflow
1. Make your changes
2. Run tests: `npm run lint`
3. Type check: `npm run type-check`
4. Test locally: `npm run dev`
5. Build: `npm run build`

### Code Style

We use:
- **ESLint** (via oxlint) for code quality
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **React Best Practices**

### Guidelines

- Keep commits focused on one change
- Write clear commit messages
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation if needed

## 📝 Commit Messages

Use clear, descriptive messages:
```
Add feature: Description of what was added

- Detail 1
- Detail 2
```

Good examples:
- `Add barcode camera scanning with jsQR`
- `Fix: IndexedDB transaction errors on some browsers`
- `Docs: Update food scanner section in README`

## 🔄 Pull Requests

1. Push to your fork
2. Open a PR with:
   - Clear description of changes
   - Link to related issue (if any)
   - Screenshots for UI changes
   - List of testing done

## 📋 Areas for Contribution

### High Priority
- [ ] Real barcode camera scanning
- [ ] Shop API integration
- [ ] Data export/import (CSV, JSON)
- [ ] Bug fixes and stability

### Medium Priority
- [ ] Recipe integration
- [ ] Advanced charts/analytics
- [ ] Dark mode
- [ ] Multiple language support

### Nice to Have
- [ ] Wearable device integration
- [ ] Cloud sync (optional)
- [ ] Mobile app (React Native)
- [ ] Meal planning features

## 🚀 Before You Submit

- [ ] Code builds without errors
- [ ] No TypeScript errors
- [ ] Linter passes
- [ ] Tested on multiple devices
- [ ] Updated relevant documentation
- [ ] Added comments where needed

## 📞 Questions?

- Check existing issues
- Open a discussion
- Comment on related PRs

---

**Thank you for contributing! Your work helps make health tracking accessible to everyone. 🎉**
